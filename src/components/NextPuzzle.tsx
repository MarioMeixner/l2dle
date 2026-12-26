import { useEffect, useState } from 'react'
import { HOUR_MS, utcHour } from '../game/puzzle'

interface Props {
  /** Hour of the win. The next puzzle is available in a different hour. */
  hour: number | undefined
  label: string
  onNext: () => void
}

/** The button for the next puzzle, or the time that remains until it is available. */
export function NextPuzzle({ hour, label, onNext }: Props) {
  const [now, setNow] = useState(() => Date.now())
  const waiting = utcHour(now) === hour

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
  const seconds = Math.ceil((HOUR_MS - (now % HOUR_MS)) / 1000)
  return (
    <p role="timer">
      Ďalšia hádanka za{' '}
      <span className="font-bold text-gold tabular-nums">
        {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
      </span>
    </p>
  )
}
