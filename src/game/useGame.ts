import { useEffect, useMemo, useState } from 'react'
import { utcDay } from './puzzle'
import { loadGame, newGame, saveGame, type DailySource } from './storage'

/**
 * The game of this day. At the start of a new day, a game that is not solved changes to the new puzzle,
 * so all players guess the same answer. A solved game stays until the player starts the next puzzle.
 */
export function useGame(source: DailySource, isAnswer: (guess: string, answer: string) => boolean) {
  const [saved, setGame] = useState(() => loadGame(source))
  const [, setDay] = useState(() => utcDay())
  useEffect(() => {
    const timer = setInterval(() => setDay(utcDay()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Read the clock here: the timer can be late in a background tab.
  const day = utcDay()
  const current = useMemo(() => newGame(source, day), [source, day])
  const solved = saved.guesses.some((guess) => isAnswer(guess, saved.answer))
  const isCurrent = saved.puzzle === current.puzzle && saved.answer === current.answer
  const game = solved || isCurrent ? saved : current
  useEffect(() => saveGame(source, game), [source, game])
  return [game, setGame] as const
}
