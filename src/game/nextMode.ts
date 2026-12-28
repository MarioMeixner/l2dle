import { CLASS_GAME, ITEM_GAME } from '../catalogs'
import { isWin } from './catalog'
import { MODES, type Mode } from './modes'
import { musicSource } from './music'
import { puzzleNumber } from './puzzle'
import type { ScoreMode } from './scores'
import { isSkillClass, SKILL_SOURCE } from './skills'
import { loadGame, newGame, saveGame, type DailySource } from './storage'

interface DailyMode {
  source: DailySource
  isAnswer: (guess: string, answer: string) => boolean
}

/** Practice is not here, because its puzzle is not the same for all players. */
const DAILY: Record<ScoreMode, DailyMode> = {
  classes: { source: CLASS_GAME, isAnswer: (guess, answer) => isWin(CLASS_GAME, guess, answer) },
  items: { source: ITEM_GAME, isAnswer: (guess, answer) => isWin(ITEM_GAME, guess, answer) },
  music: { source: musicSource(), isAnswer: (guess, answer) => guess === answer },
  skills: { source: SKILL_SOURCE, isAnswer: isSkillClass },
}

const isDaily = (mode: Mode): mode is ScoreMode => mode !== 'practice'

function isSolved({ source, isAnswer }: DailyMode): boolean {
  const { guesses, answer } = loadGame(source)
  return guesses.some((guess) => isAnswer(guess, answer))
}

/** The next mode, in the order of the server list, that the player did not solve today. */
export function nextUnsolvedMode(current: ScoreMode): ScoreMode | null {
  const modes = MODES.map(({ id }) => id).filter(isDaily)
  const start = modes.indexOf(current) + 1
  const others = [...modes.slice(start), ...modes.slice(0, start - 1)]
  return (
    others.find((mode) => {
      const { source } = DAILY[mode]
      return source.slugs.length > 0 && !(loadGame(source).puzzle === puzzleNumber() && isSolved(DAILY[mode]))
    }) ?? null
  )
}

/** A solved game from an earlier day stays until the next puzzle starts. Start it, so the player can guess immediately. */
export function startCurrentPuzzle(mode: ScoreMode): void {
  const { source } = DAILY[mode]
  if (loadGame(source).puzzle !== puzzleNumber()) saveGame(source, newGame(source))
}
