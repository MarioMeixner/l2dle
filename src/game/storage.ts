import type { Catalog } from './catalog'
import { EMPTY_STATS, type Stats } from './stats'

/** From the version with one class each day. Puzzle 1 was on this UTC day. */
const OLD_DAILY_KEY = 'l2dle:daily'
const OLD_FIRST_DAY = 20812

/** The storage needs only the key and the check for a known slug. */
type Source = Pick<Catalog, 'storageKey'> & { find: (slug: string) => unknown }

export interface MainGame {
  puzzle: number
  guesses: string[]
}

export interface PracticeGame {
  answer: string
  guesses: string[]
}

type Json = Record<string, unknown>

function read(key: string): Json | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return typeof value === 'object' && value !== null ? (value as Json) : null
  } catch {
    return null
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is full or blocked. The game continues without a saved state.
  }
}

const cleanGuesses = (source: Source, value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((s): s is string => typeof s === 'string' && !!source.find(s)))]
    : []

const isPuzzle = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1

export function loadGame(source: Source): MainGame {
  const saved = read(`${source.storageKey}:game`)
  if (isPuzzle(saved?.puzzle)) return { puzzle: saved.puzzle, guesses: cleanGuesses(source, saved.guesses) }

  const old = source.storageKey === 'l2dle' ? read(OLD_DAILY_KEY) : null
  const puzzle = Number(old?.day) - OLD_FIRST_DAY + 1
  return isPuzzle(puzzle) ? { puzzle, guesses: cleanGuesses(source, old?.guesses) } : { puzzle: 1, guesses: [] }
}

export const saveGame = (source: Source, game: MainGame): void =>
  write(`${source.storageKey}:game`, game)

export function loadPractice(source: Source): PracticeGame | null {
  const saved = read(`${source.storageKey}:practice`)
  return typeof saved?.answer === 'string' && source.find(saved.answer)
    ? { answer: saved.answer, guesses: cleanGuesses(source, saved.guesses) }
    : null
}

export const savePractice = (source: Source, game: PracticeGame): void =>
  write(`${source.storageKey}:practice`, game)

export function loadStats(source: Source): Stats {
  const saved = read(`${source.storageKey}:stats`)
  if (!saved) return EMPTY_STATS
  const count = (value: unknown) => (Number.isInteger(value) && (value as number) >= 0 ? (value as number) : 0)
  return {
    solved: count(saved.solved),
    totalGuesses: count(saved.totalGuesses),
    streak: count(saved.streak),
    bestStreak: count(saved.bestStreak),
    lastSolvedDay: Number.isInteger(saved.lastSolvedDay) ? (saved.lastSolvedDay as number) : null,
  }
}

export const saveStats = (source: Source, stats: Stats): void =>
  write(`${source.storageKey}:stats`, stats)
