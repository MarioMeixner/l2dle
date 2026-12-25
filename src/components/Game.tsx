import { useEffect, useRef, useState, type ReactNode } from 'react'
import { getClass } from '../data/classes'
import { ATTRIBUTES, compareClasses } from '../game/compare'
import { solvedText } from '../game/share'
import { CharacterCard } from './CharacterCard'
import { ClassPicker } from './ClassPicker'
import { GuessBoard, Legend } from './GuessBoard'

/** Time for the last tile to finish its flip. */
const FLIP_MS = (ATTRIBUTES.length - 1) * 260 + 520 + 250

const reducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

interface Props {
  answerSlug: string
  guesses: readonly string[]
  onGuess: (slug: string) => void
  /** Content of the victory card below the class name. */
  children: ReactNode
}

export function Game({ answerSlug, guesses, onGuess, children }: Props) {
  const answer = getClass(answerSlug)
  const solved = guesses.includes(answerSlug)
  const [animatedSlug, setAnimatedSlug] = useState<string | null>(null)
  const [revealed, setRevealed] = useState(solved)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (!solved || revealed) return
    const timer = setTimeout(() => setRevealed(true), reducedMotion() ? 0 : FLIP_MS)
    return () => clearTimeout(timer)
  }, [solved, revealed])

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

  const last = animatedSlug ? getClass(animatedSlug) : null
  const lastResults = last ? compareClasses(last, answer) : []
  const count = (result: string) => lastResults.filter((r) => r === result).length

  return (
    <div className="flex flex-col gap-5">
      {revealed ? (
        <section
          aria-labelledby="victory-title"
          className="window mx-auto grid w-full max-w-2xl sm:grid-cols-2"
        >
          <CharacterCard cls={answer} />
          <div className="flex flex-col justify-center gap-5 p-5 text-center sm:p-6">
            <div>
              <h2 id="victory-title" ref={headingRef} tabIndex={-1} className="font-display text-3xl leading-tight text-balance text-gold outline-none [text-shadow:0_2px_3px_#000]">
                {answer.name}
              </h2>
              <p className="mt-1.5 first-letter:uppercase">{solvedText(guesses.length)}</p>
            </div>
            {children}
          </div>
        </section>
      ) : (
        <div className="flex flex-col gap-4">
          <ClassPicker guesses={guesses} disabled={solved} onPick={guess} />
          <Legend />
        </div>
      )}
      <p role="status" className="sr-only">
        {last && `${last.name}: zhoda ${count('exact')}, čiastočná zhoda ${count('partial')}, nezhoda ${count('wrong')}.`}
      </p>
      <GuessBoard guesses={guesses} answer={answer} animatedSlug={animatedSlug} />
    </div>
  )
}
