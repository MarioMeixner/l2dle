import { useEffect, useEffectEvent, useState, type ReactNode } from 'react'

/** The bar fills in this time. Then the enchant has its result. */
export const ENCHANT_MS = 2000

interface Props {
  scrollIcon: ReactNode
  /** The weapon in the right slot, or null if the slot is empty. */
  itemIcon: ReactNode
  text: string
  canStart: boolean
  onPlaceItem: () => void
  onFinish: () => void
  onClose: () => void
}

/** The window "Item Enchant" of the game. If it closes before the bar is full, the scroll stays. */
export function EnchantWindow({ scrollIcon, itemIcon, text, canStart, onPlaceItem, onFinish, onClose }: Props) {
  const [running, setRunning] = useState(false)
  const finish = useEffectEvent(() => {
    setRunning(false)
    onFinish()
  })

  useEffect(() => {
    if (!running) return
    const timer = setTimeout(() => finish(), ENCHANT_MS)
    return () => clearTimeout(timer)
  }, [running])

  return (
    <section role="dialog" aria-labelledby="enchant" className="enchant-window">
      <Ornaments />
      <h2 id="enchant" className="enchant-title">
        Item Enchant
      </h2>
      <div className="enchant-body">
        <div className="enchant-slots">
          <span className="enchant-slot">{scrollIcon}</span>
          <button
            type="button"
            className="enchant-slot"
            aria-label={itemIcon ? 'Zbraň je vložená' : 'Vložiť zbraň'}
            disabled={running || Boolean(itemIcon)}
            onClick={onPlaceItem}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault()
              onPlaceItem()
            }}
          >
            {itemIcon}
          </button>
          {/* The slot for the items that increase the chance. This game does not have them. */}
          <span aria-hidden="true" className="enchant-slot enchant-support" />
        </div>
        <p role="status">{text}</p>
      </div>
      <div className="enchant-progress">
        {running && <span style={{ animationDuration: `${ENCHANT_MS}ms` }} />}
      </div>
      <div className="flex justify-center gap-1.5 pt-1.5">
        <button type="button" className="enchant-button" disabled={!canStart || running} onClick={() => setRunning(true)}>
          Start
        </button>
        <button type="button" className="enchant-button" onClick={onClose}>
          Close
        </button>
      </div>
    </section>
  )
}

/** The bronze corners and the crown of the frame. */
const Ornaments = () => (
  <>
    {['top-left', 'top-right', 'bottom-left', 'bottom-right'].map((corner) => (
      <svg key={corner} aria-hidden="true" viewBox="0 0 24 40" className={`enchant-corner enchant-${corner}`}>
        <path d="M23 5C16 1 11 6 6 5C7 10 1 13 4 20C6 25 9 27 6 38" />
        <path d="M21 8C14 6 9 9 8 13C5 18 11 23 6 33" />
      </svg>
    ))}
    <svg aria-hidden="true" viewBox="0 0 110 20" className="enchant-crown">
      <path d="M1 10C12 11 14 17 25 17C38 17 44 7 55 2C66 7 72 17 85 17C96 17 98 11 109 10" />
      <path d="M8 10C16 9 22 14 32 13C42 12 46 7 55 13C64 7 68 12 78 13C88 14 94 9 102 10" />
      <path d="M55 5L60 10L55 15L50 10Z" fill="#16150f" />
    </svg>
  </>
)
