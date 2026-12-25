import { useEffect, useState } from 'react'
import { dailySlug, DAY_MS, msUntilNextDay, puzzleNumber } from '../game/daily'
import { shareText } from '../game/share'
import { currentStreak, recordWin } from '../game/stats'
import { loadDaily, loadStats, saveDaily, saveStats } from '../game/storage'
import { Game } from './Game'

/** The gauge fills during the UTC day. It is full when the next class starts. */
function Countdown() {
  const [left, setLeft] = useState(() => msUntilNextDay())
  useEffect(() => {
    const timer = setInterval(() => setLeft(msUntilNextDay()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.floor(left / 1000)
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
  return (
    <div>
      <p className="mb-1.5 text-sm text-label">Do ďalšej classy</p>
      <div className="gauge">
        <div className="gauge-fill" style={{ width: `${100 - (left / DAY_MS) * 100}%` }} />
        <span className="relative text-sm leading-5 font-bold tabular-nums [text-shadow:0_1px_2px_#000,0_0_3px_#000]">
          {parts.map((n) => String(n).padStart(2, '0')).join(':')}
        </span>
      </div>
    </div>
  )
}

function ShareButton({ text }: { text: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function share() {
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
  }

  return (
    <div>
      <button type="button" className="button" onClick={share}>
        Zdieľať výsledok
      </button>
      <p role="status" className="mt-2 text-sm text-label empty:hidden">
        {state === 'copied' && 'Skopírované. Vlož to kamkoľvek.'}
        {state === 'failed' && 'Prehliadač zablokoval kopírovanie. Skopíruj tento text:'}
      </p>
      {state === 'failed' && (
        <textarea
          readOnly
          aria-label="Výsledok na zdieľanie"
          rows={5}
          value={text}
          onFocus={(event) => event.target.select()}
          className="well mt-1 w-full p-2 text-base"
        />
      )}
    </div>
  )
}

/** Mount with `key={day}`, so that a new day starts a new game. */
export function DailyGame({ day }: { day: number }) {
  const answer = dailySlug(day)
  const [guesses, setGuesses] = useState(() => loadDaily(day))
  const [stats, setStats] = useState(loadStats)

  function onGuess(slug: string) {
    const next = [...guesses, slug]
    setGuesses(next)
    saveDaily(day, next)
    if (slug === answer) {
      // Read again: a different tab can have newer stats.
      const updated = recordWin(loadStats(), day, next.length)
      saveStats(updated)
      setStats(updated)
    }
  }

  const facts = [
    ['Séria', currentStreak(stats, day)],
    ['Najlepšia séria', stats.bestStreak],
    ['Uhádnuté dni', stats.solved],
    ['Priemer pokusov', stats.solved ? (stats.totalGuesses / stats.solved).toFixed(1).replace('.', ',') : '0'],
  ] as const

  return (
    <Game answerSlug={answer} guesses={guesses} onGuess={onGuess}>
      <dl className="well px-3 py-1.5">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-1">
            <dt className="text-label">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <Countdown />
      <ShareButton text={shareText(puzzleNumber(day), guesses, answer, location.origin + location.pathname)} />
    </Game>
  )
}
