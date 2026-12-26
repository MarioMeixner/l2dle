import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getEntry, isWin, type Catalog, type Entry } from '../game/catalog'
import { solvedText } from '../game/share'
import { GuessBoard, Legend } from './GuessBoard'
import { Picker } from './Picker'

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
  const { Card, Icon } = catalog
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
        <section
          aria-labelledby="victory-title"
          className={`window mx-auto grid w-full ${Card ? 'max-w-2xl sm:grid-cols-2' : 'max-w-md'}`}
        >
          {Card && <Card entry={answer} />}
          <div className="flex flex-col justify-center gap-5 p-5 text-center sm:p-6">
            {!Card && (
              <div className="relative mx-auto mt-2 size-24">
                <div className="logo-halo halo-reveal absolute -inset-1/4 rounded-full [animation-delay:0ms]" />
                <div className="logo logo-reveal relative h-full w-full [animation-delay:0ms]">
                  <Icon entry={answer} className="h-full w-full" />
                </div>
              </div>
            )}
            <div>
              <h2 id="victory-title" ref={headingRef} tabIndex={-1} className="font-display text-3xl leading-tight text-balance text-gold outline-none [text-shadow:0_2px_3px_#000]">
                {answer.name}
              </h2>
              <p className="mt-1.5 first-letter:uppercase">{solvedText(guesses.length)}</p>
              {winner && winner !== answerSlug && (
                <p className="mt-1.5 text-sm text-label">
                  {getEntry(catalog, winner).name} má rovnaké vlastnosti, preto tvoj tip platí.
                </p>
              )}
            </div>
            {children}
          </div>
        </section>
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
