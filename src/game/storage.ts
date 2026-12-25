import { findClass } from '../data/classes'
import { EMPTY_STATS, type Stats } from './stats'

const DAILY_KEY = 'l2dle:daily'
const PRACTICE_KEY = 'l2dle:practice'
const STATS_KEY = 'l2dle:stats'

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

const cleanGuesses = (value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((s): s is string => typeof s === 'string' && !!findClass(s)))]
    : []

export function loadDaily(day: number): string[] {
  const saved = read(DAILY_KEY)
  return saved?.day === day ? cleanGuesses(saved.guesses) : []
}

export const saveDaily = (day: number, guesses: readonly string[]): void =>
  write(DAILY_KEY, { day, guesses })

export function loadPractice(): PracticeGame | null {
  const saved = read(PRACTICE_KEY)
  return typeof saved?.answer === 'string' && findClass(saved.answer)
    ? { answer: saved.answer, guesses: cleanGuesses(saved.guesses) }
    : null
}

export const savePractice = (game: PracticeGame): void => write(PRACTICE_KEY, game)

export function loadStats(): Stats {
  const saved = read(STATS_KEY)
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

export const saveStats = (stats: Stats): void => write(STATS_KEY, stats)
