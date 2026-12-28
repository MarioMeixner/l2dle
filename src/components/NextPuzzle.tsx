import { useEffect, useState } from 'react'
import { DAY_MS, puzzleRound, utcDay } from '../game/puzzle'

interface Props {
  /** `puzzleRound` of the win. The next puzzle is available in a different round. */
  day: number | undefined
  label: string
  onNext: () => void
}

const twoDigits = (value: number): string => String(value).padStart(2, '0')

/** The button for the next puzzle, or the time that remains until it is available. */
export function NextPuzzle({ day, label, onNext }: Props) {
  const [now, setNow] = useState(() => Date.now())
  const waiting = puzzleRound(utcDay(now)) === day

  useEffect(() => {
    if (!waiting) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [waiting])

  if (!waiting) {
    return (
      <div>
        <button type="button" className="button" onClick={onNext}>
          {label}
        </button>
      </div>
    )
  }
  const seconds = Math.ceil((DAY_MS - (now % DAY_MS)) / 1000)
  return (
    <p role="timer">
      Ďalšia hádanka za{' '}
      <span className="font-bold text-gold tabular-nums">
        {Math.floor(seconds / 3600)}:{twoDigits(Math.floor(seconds / 60) % 60)}:{twoDigits(seconds % 60)}
      </span>
    </p>
  )
}
