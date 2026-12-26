import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getEntry, isWin, type Catalog, type Entry } from '../game/catalog'
import { GuessBoard, Legend } from './GuessBoard'
import { Picker } from './Picker'
import { VictoryCard } from './VictoryCard'

/** Time for the last tile to finish its flip. */
const flipMs = (tiles: number) => (tiles - 1) * 260 + 520 + 250

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

interface Props<T extends Entry> {
  catalog: Catalog<T>
  answerSlug: string
  guesses: readonly string[]
  onGuess: (slug: string) => void
  /** Content of the victory card below the name. */
  children: ReactNode
}

export function Game<T extends Entry>({ catalog, answerSlug, guesses, onGuess, children }: Props<T>) {
  const { Icon } = catalog
  const answer = getEntry(catalog, answerSlug)
  const winner = guesses.find((slug) => isWin(catalog, slug, answerSlug))
  const solved = winner !== undefined
  const flipTime = flipMs(catalog.columns.length)
  const [animatedSlug, setAnimatedSlug] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(solved)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!solved || revealed) return
    const timer = setTimeout(() => setRevealed(true), reducedMotion() ? 0 : flipTime)
    return () => clearTimeout(timer)
  }, [solved, revealed, flipTime])

  // After a new win, move the reader to the card. After a page reload, do not move.
  useEffect(() => {
    if (!revealed || !animatedSlug) return
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo?.({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
  }, [revealed, animatedSlug])

  function guess(slug: string) {
    if (solved || guesses.includes(slug)) return
    setAnimatedSlug(slug)
    onGuess(slug)
  }

  const last = animatedSlug ? getEntry(catalog, animatedSlug) : null
  const lastResults = last ? catalog.compare(last, answer) : []
  const count = (result: string) => lastResults.filter((tile) => tile.result === result).length

  return (
    <div className="flex flex-col gap-5">
      {revealed ? (
        <VictoryCard
          icon={<Icon entry={answer} className="h-full w-full" />}
          title={answer.name}
          guesses={guesses.length}
          headingRef={headingRef}
          note={
            winner &&
            winner !== answerSlug && (
              <p className="mt-1.5 text-sm text-label">
                {getEntry(catalog, winner).name} má rovnaké vlastnosti, preto tvoj tip platí.
              </p>
            )
          }
        >
          {children}
        </VictoryCard>
      ) : (
        <div className="flex flex-col gap-4">
          <Picker catalog={catalog} guesses={guesses} disabled={solved} onPick={guess} />
          <Legend results={catalog.results} />
        </div>
      )}
      <p role="status" className="sr-only">
        {last && `${last.name}: zhoda ${count('exact')}, čiastočná zhoda ${count('partial')}, nezhoda ${count('wrong')}.`}
      </p>
      <GuessBoard catalog={catalog} guesses={guesses} answer={answer} animatedSlug={animatedSlug} />
    </div>
  )
}
