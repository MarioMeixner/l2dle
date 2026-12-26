import { useEffect, useMemo, useState } from 'react'
import { utcHour } from './puzzle'
import { loadGame, newGame, saveGame, type HourlySource } from './storage'

/**
 * The game of this hour. At the start of a new hour, a game that is not solved changes to the new puzzle,
 * so all players guess the same answer. A solved game stays until the player starts the next puzzle.
 */
export function useGame(source: HourlySource, isAnswer: (guess: string, answer: string) => boolean) {
  const [saved, setGame] = useState(() => loadGame(source))
  const [, setHour] = useState(() => utcHour())
  useEffect(() => {
    const timer = setInterval(() => setHour(utcHour()), 1000)
    return () => clearInterval(timer)
  }, [])

  // Read the clock here: the timer can be late in a background tab.
  const hour = utcHour()
  const current = useMemo(() => newGame(source, hour), [source, hour])
  const solved = saved.guesses.some((guess) => isAnswer(guess, saved.answer))
  const isCurrent = saved.puzzle === current.puzzle && saved.answer === current.answer
  const game = solved || isCurrent ? saved : current
  useEffect(() => saveGame(source, game), [source, game])
  return [game, setGame] as const
}
