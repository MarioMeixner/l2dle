import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ENCHANT_CHANCE, enchantChance, START_SCROLLS, weaponLevel, weaponStats, type Prize } from '../game/enchant'
import { rankMaces, sendMace, syncMaces, type Mace } from '../game/maces'
import { MODES } from '../game/modes'
import { loadPrizes } from '../game/prizes'
import { DAY_MS } from '../game/puzzle'
import { loadUsedScrolls, saveUsedScrolls } from '../game/storage'
import { EnchantWindow } from './EnchantWindow'
import { MaceIcon, WeaponIcon } from './MaceIcon'
import { MaceTable } from './MaceTable'

const SCROLL_NAME = 'Blessed Scroll: Enchant Weapon (Grade S)'
const percent = (chance: number) => `${Math.round(chance * 100)} %`
const weaponName = (level: number) => (level > 0 ? `+${level} Arcana Mace` : 'Arcana Mace')
const dayText = (day: number) => new Date(day * DAY_MS).toLocaleDateString('sk-SK', { timeZone: 'UTC' })

interface Props {
  username: string
  scene: string
  onBack: () => void
}

export function EnchantPage({ username, scene, onBack }: Props) {
  const [prizes, setPrizes] = useState<Prize[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [maces, setMaces] = useState<Mace[] | null>(null)
  const [macesFailed, setMacesFailed] = useState(false)
  const [used, setUsed] = useState(loadUsedScrolls)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(false)
  /** The result of the last enchant in the open window. */
  const [result, setResult] = useState<string | null>(null)
  const [flash, setFlash] = useState(0)
  const [messages, setMessages] = useState<string[]>([])
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    async function load() {
      // A different tab can use scrolls.
      setUsed(loadUsedScrolls())
      try {
        const loaded = await loadPrizes(username)
        if (!active) return
        setPrizes(loaded)
        setFailed(false)
      } catch {
        if (active) setFailed(true)
      }
    }
    // Separate from the prizes: if the table of the maces fails, the player can still enchant.
    async function loadMaces() {
      try {
        const loaded = await syncMaces(username)
        if (!active) return
        setMaces(loaded)
        setUsed(loadUsedScrolls())
        setMacesFailed(false)
      } catch {
        if (active) setMacesFailed(true)
      }
    }
    function loadAll() {
      void load()
      void loadMaces()
    }
    loadAll()
    // A new day can start while the page is open.
    const onFocus = loadAll
    window.addEventListener('focus', onFocus)
    return () => {
      active = false
      window.removeEventListener('focus', onFocus)
    }
  }, [username, attempt])

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight
  }, [messages])

  const earned = START_SCROLLS + (prizes?.length ?? 0)
  const scrolls = Math.max(0, earned - used)
  const level = weaponLevel(username, used)
  const { pAtk, mAtk } = weaponStats(level)

  function close() {
    setOpen(false)
    setSelected(false)
    setResult(null)
  }

  function placeItem() {
    setSelected(true)
    setResult(null)
  }

  function windowText(): string {
    if (result) return result
    if (!selected) return 'Select item to enchant.'
    return `Enchant success rate: ${percent(enchantChance(level))}`
  }

  function enchant() {
    setSelected(false)
    const current = loadUsedScrolls()
    if (current >= earned) return setUsed(current)
    const before = weaponLevel(username, current)
    const after = weaponLevel(username, current + 1)
    saveUsedScrolls(current + 1)
    setUsed(current + 1)
    sendMace(username, current + 1).catch(() => setMacesFailed(true))
    if (after > before) setFlash((count) => count + 1)
    // The texts of the game. It shows the level from before the enchant.
    const text =
      after > before
        ? `Your ${weaponName(before)} has been successfully enchanted.`
        : 'Failed in Blessed Enchant. The enchant value of the item became 0.'
    setResult(text)
    setMessages((old) => [...old, text])
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-4xl flex-col px-2 py-5 sm:px-4 sm:py-8">
      <div aria-hidden="true" className="scene" style={{ backgroundImage: scene }} />
      <p className="mb-4 flex items-center justify-end gap-3 text-sm [text-shadow:0_1px_2px_#000,0_0_4px_#000]">
        <span className="font-bold text-gold">{username}</span>
        <button type="button" onClick={onBack} className="underline underline-offset-2 hover:text-gold">
          Späť
        </button>
      </p>
      <main className="grid items-start gap-4 sm:grid-cols-2">
        {/* On a phone, the prizes are below the inventory and the messages. */}
        <div className="contents gap-4 sm:grid">
          <section aria-labelledby="weapon" className="window">
            <h1 id="weapon" className="window-title">
              {weaponName(level)}
            </h1>
            <MaceIcon level={level} className="my-6">
              {flash > 0 && <span key={flash} className="weapon-flash" />}
            </MaceIcon>
            <dl className="well grid grid-cols-2 gap-x-4 px-3 py-1.5">
              <Fact label="P. Atk." value={pAtk} />
              <Fact label="M. Atk." value={mAtk} />
              <Fact label="Grade" value="S" />
              <Fact label={`Šanca na +${level + 1}`} value={percent(enchantChance(level))} />
            </dl>
          </section>

          <section aria-labelledby="maces" className="window order-last">
            <h2 id="maces" className="window-title">
              Rebríček enchantu
            </h2>
            {maces && <MaceTable maces={rankMaces(maces, username, used)} username={username} />}
            {!maces && !macesFailed && <p className="p-4 text-center">Načítavam rebríček…</p>}
            {macesFailed && (
              <div role="alert" className="flex flex-col items-center gap-3 p-4 text-center">
                <p>Spojenie s rebríčkom zlyhalo.</p>
                <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
                  Skúsiť znova
                </button>
              </div>
            )}
          </section>

          <section aria-labelledby="prizes" className="window order-last">
            <h2 id="prizes" className="window-title">
              Odmeny
            </h2>
            <p className="px-1 py-2">
              Každý hráč dostal {START_SCROLLS} scrollov. Za každú hádanku, v ktorej si na konci dňa (polnoc UTC) prvý, dostaneš ďalší. Do +3 je
              enchant istý, potom má šancu {percent(ENCHANT_CHANCE)}. Pri neúspechu zbraň zostane, ale klesne na +0.
            </p>
            {prizes && prizes.length > 0 && (
              <ul className="well max-h-40 overflow-y-auto">
                {[...prizes].reverse().map(({ mode, day }) => (
                  <li key={`${day}:${mode}`} className="flex justify-between gap-3 px-2 py-1">
                    <span>
                      {dayText(day)} – {MODES.find(({ id }) => id === mode)?.label}
                    </span>
                    <span className="text-gold">BEWS</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="grid gap-4">
          <section aria-labelledby="inventory" className="window">
            <h2 id="inventory" className="window-title">
              Inventory
            </h2>
            <div className="inventory py-2">
              <button
                type="button"
                draggable={open}
                className="inventory-slot"
                aria-label={weaponName(level)}
                disabled={!open || selected || scrolls === 0}
                onClick={placeItem}
              >
                <WeaponIcon />
              </button>
              {scrolls > 0 && (
                <button
                  type="button"
                  className="inventory-slot"
                  title={SCROLL_NAME}
                  aria-label={`${SCROLL_NAME}, počet ${scrolls}`}
                  onClick={() => {
                    setOpen(true)
                    setResult(null)
                  }}
                >
                  <ScrollIcon />
                  <span aria-hidden="true" className="inventory-count">
                    {scrolls}
                  </span>
                </button>
              )}
            </div>
            {failed ? (
              <div role="alert" className="flex flex-col items-center gap-3 p-2 text-center">
                <p>Scrolly sa nepodarilo načítať.</p>
                <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
                  Skúsiť znova
                </button>
              </div>
            ) : (
              <p className="text-label">
                {!prizes && 'Načítavam scrolly…'}
                {prizes && scrolls === 0 && 'Nemáš žiadny scroll.'}
                {prizes && scrolls > 0 && (open ? 'Klikni na zbraň alebo ju potiahni do okna.' : 'Klikni na scroll a použi ho.')}
              </p>
            )}
          </section>

          {open && (
            <EnchantWindow
              scrollIcon={scrolls > 0 && <ScrollIcon />}
              itemIcon={selected ? <WeaponIcon /> : null}
              text={windowText()}
              canStart={selected && scrolls > 0}
              onPlaceItem={placeItem}
              onFinish={enchant}
              onClose={close}
            />
          )}

          <section aria-labelledby="messages" className="window">
            <h2 id="messages" className="window-title">
              System
            </h2>
            <div ref={logRef} role="log" className="well mt-1.5 h-28 overflow-y-auto px-2 py-1 text-[#b09b79]">
              {messages.map((text, index) => (
                <p key={index}>{text}</p>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}

const Fact = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="flex justify-between gap-2 py-0.5">
    <dt className="text-label">{label}</dt>
    <dd className="font-bold">{value}</dd>
  </div>
)

const icon = (file: string) => `${import.meta.env.BASE_URL}images/items/${file}.png`

const ScrollIcon = () => <img src={icon('etc_blessed_scrl_of_ench_wp_s_i05')} alt="" className="block h-full w-full" />
