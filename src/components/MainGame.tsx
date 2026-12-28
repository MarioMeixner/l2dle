import { useState, type ReactNode } from 'react'
import { isWin, type Catalog, type Entry } from '../game/catalog'
import { puzzleNumber, puzzleRound, utcDay } from '../game/puzzle'
import { shareText } from '../game/share'
import { currentStreak, recordWin } from '../game/stats'
import { loadStats, newGame, saveStats, type MainGame as GameState } from '../game/storage'
import { Game } from './Game'
import { NextPuzzle } from './NextPuzzle'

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

interface Props<T extends Entry> {
  catalog: Catalog<T>
  game: GameState
  onChange: (game: GameState) => void
  onWin: (guesses: number) => void
  /** Content below the share button. */
  children?: ReactNode
}

/** Mount with `key={game.puzzle}`, so that each puzzle starts with a clean state. */
export function MainGame<T extends Entry>({ catalog, game, onChange, onWin, children }: Props<T>) {
  const { puzzle, answer, guesses } = game
  const [stats, setStats] = useState(() => loadStats(catalog))

  function onGuess(slug: string) {
    // The day changed immediately before this guess, so the guess is too late.
    if (puzzle !== puzzleNumber()) return onChange(newGame(catalog))
    const next = [...guesses, slug]
    onChange({ puzzle, answer, guesses: next, day: puzzleRound() })
    if (isWin(catalog, slug, answer)) {
      // Read again: a different tab can have newer stats.
      const updated = recordWin(loadStats(catalog), utcDay(), next.length)
      saveStats(catalog, updated)
      setStats(updated)
      onWin(next.length)
    }
  }

  const facts = [
    [catalog.text.solved, stats.solved],
    ['Priemer pokusov', stats.solved ? (stats.totalGuesses / stats.solved).toFixed(1).replace('.', ',') : '0'],
    ['Séria dní', currentStreak(stats, utcDay())],
    ['Najlepšia séria dní', stats.bestStreak],
  ] as const

  return (
    <Game catalog={catalog} answerSlug={answer} guesses={guesses} onGuess={onGuess}>
      <dl className="well px-3 py-1.5">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-1">
            <dt className="text-label">{label}</dt>
            <dd className="font-bold">{value}</dd>
          </div>
        ))}
      </dl>
      <NextPuzzle
        day={game.day}
        label={catalog.text.next}
        onNext={() => onChange(newGame(catalog))}
      />
      <ShareButton text={shareText(catalog, puzzle, guesses, answer, location.origin + location.pathname)} />
      {children}
    </Game>
  )
}
