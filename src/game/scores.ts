import type { Win } from './enchant'
import type { Mode } from './modes'
import { utcDay } from './puzzle'
import { read, write } from './storage'

const SCORES_KEY = 'l2dle:scores'
const WINS_KEY = 'l2dle:wins'

/** Practice has no score. */
export type ScoreMode = Exclude<Mode, 'practice'>

/** The result of one player in one mode today. */
export interface Score {
  mode: ScoreMode
  name: string
  /** The number of guesses in the last win. */
  last: number
  wins: number
  /** Time of the last win, in milliseconds. */
  at: number
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1

function isScore(value: unknown): value is Score {
  if (typeof value !== 'object' || value === null) return false
  const { mode, name, last, wins, at } = value as Record<string, unknown>
  return typeof mode === 'string' && typeof name === 'string' && isCount(last) && isCount(wins) && isCount(at)
}

/** All players of this browser share the scores. The scores of a different day do not count. */
function loadToday(now: number): Score[] {
  const saved = read(SCORES_KEY)
  return saved?.day === utcDay(now) && Array.isArray(saved.scores) ? saved.scores.filter(isScore) : []
}

/** The fewest guesses are first. Then more wins are better, and then the earlier result. */
export const sortScores = (scores: readonly Score[]): Score[] =>
  [...scores].sort((a, b) => a.last - b.last || b.wins - a.wins || a.at - b.at)

export const loadScores = (mode: ScoreMode, now: number = Date.now()): Score[] =>
  sortScores(loadToday(now).filter((score) => score.mode === mode))

/** Upper and lower case letters are the same player. */
export const isSamePlayer = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase()

/** Add the wins in the order of time: the newest win replaces the result of the player. */
export function addWin(scores: readonly Score[], mode: ScoreMode, name: string, guesses: number, at: number): Score[] {
  const old = scores.find((score) => score.mode === mode && isSamePlayer(score.name, name))
  return [...scores.filter((score) => score !== old), { mode, name, last: guesses, wins: (old?.wins ?? 0) + 1, at }]
}

export function recordScore(mode: ScoreMode, name: string, guesses: number, now: number = Date.now()): void {
  write(SCORES_KEY, { day: utcDay(now), scores: addWin(loadToday(now), mode, name, guesses, now) })
  write(WINS_KEY, { wins: [...loadWins(), { mode, name, guesses, at: now }] })
}

function isWinRecord(value: unknown): value is Win {
  if (typeof value !== 'object' || value === null) return false
  const { mode, name, guesses, at } = value as Record<string, unknown>
  return typeof mode === 'string' && typeof name === 'string' && isCount(guesses) && isCount(at)
}

/** All wins of this browser, also from earlier days. They give the prizes if there is no shared scoreboard. */
export function loadWins(): Win[] {
  const saved = read(WINS_KEY)?.wins
  return Array.isArray(saved) ? saved.filter(isWinRecord) : []
}
