import type { Mode } from './modes'
import { utcDay } from './puzzle'
import { read, write } from './storage'

const SCORES_KEY = 'l2dle:scores'

/** Practice has no score. */
export type ScoreMode = Exclude<Mode, 'practice'>

/** The result of one player in one mode today. */
export interface Score {
  mode: ScoreMode
  name: string
  /** The smallest number of guesses in one puzzle. */
  best: number
  wins: number
  /** Time of the best result, in milliseconds. */
  at: number
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1

function isScore(value: unknown): value is Score {
  if (typeof value !== 'object' || value === null) return false
  const { mode, name, best, wins, at } = value as Record<string, unknown>
  return typeof mode === 'string' && typeof name === 'string' && isCount(best) && isCount(wins) && isCount(at)
}

/** All players of this browser share the scores. The scores of a different day do not count. */
function loadToday(now: number): Score[] {
  const saved = read(SCORES_KEY)
  return saved?.day === utcDay(now) && Array.isArray(saved.scores) ? saved.scores.filter(isScore) : []
}

/** The fewest guesses are first. Then more wins are better, and then the earlier result. */
export const loadScores = (mode: ScoreMode, now: number = Date.now()): Score[] =>
  loadToday(now)
    .filter((score) => score.mode === mode)
    .sort((a, b) => a.best - b.best || b.wins - a.wins || a.at - b.at)

/** Upper and lower case letters are the same player. */
export const isSamePlayer = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase()

export function recordScore(mode: ScoreMode, name: string, guesses: number, now: number = Date.now()): void {
  const scores = loadToday(now)
  const old = scores.find((score) => score.mode === mode && isSamePlayer(score.name, name))
  const best = old && old.best <= guesses ? { best: old.best, at: old.at } : { best: guesses, at: now }
  write(SCORES_KEY, {
    day: utcDay(now),
    scores: [...scores.filter((score) => score !== old), { mode, name, wins: (old?.wins ?? 0) + 1, ...best }],
  })
}
