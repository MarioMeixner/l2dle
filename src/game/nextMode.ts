import { CLASS_GAME, ITEM_GAME } from '../catalogs'
import { isWin } from './catalog'
import { MODES, type Mode } from './modes'
import { musicSource } from './music'
import { puzzleNumber } from './puzzle'
import type { ScoreMode } from './scores'
import { loadGame, newGame, saveGame, type HourlySource } from './storage'

interface HourlyMode {
  source: HourlySource
  isAnswer: (guess: string, answer: string) => boolean
}

/** Practice is not here, because its puzzle is not the same for all players. */
const HOURLY: Record<ScoreMode, HourlyMode> = {
  classes: { source: CLASS_GAME, isAnswer: (guess, answer) => isWin(CLASS_GAME, guess, answer) },
  items: { source: ITEM_GAME, isAnswer: (guess, answer) => isWin(ITEM_GAME, guess, answer) },
  music: { source: musicSource(), isAnswer: (guess, answer) => guess === answer },
}

const isHourly = (mode: Mode): mode is ScoreMode => mode !== 'practice'

function isSolved({ source, isAnswer }: HourlyMode): boolean {
  const { guesses, answer } = loadGame(source)
  return guesses.some((guess) => isAnswer(guess, answer))
}

/** The next mode, in the order of the server list, that the player did not solve in this hour. */
export function nextUnsolvedMode(current: ScoreMode): ScoreMode | null {
  const modes = MODES.map(({ id }) => id).filter(isHourly)
  const start = modes.indexOf(current) + 1
  const others = [...modes.slice(start), ...modes.slice(0, start - 1)]
  return (
    others.find((mode) => {
      const { source } = HOURLY[mode]
      return source.slugs.length > 0 && !(loadGame(source).puzzle === puzzleNumber() && isSolved(HOURLY[mode]))
    }) ?? null
  )
}

/** A solved game from an earlier hour stays until the next puzzle starts. Start it, so the player can guess immediately. */
export function startCurrentPuzzle(mode: ScoreMode): void {
  const { source } = HOURLY[mode]
  if (loadGame(source).puzzle !== puzzleNumber()) saveGame(source, newGame(source))
}
