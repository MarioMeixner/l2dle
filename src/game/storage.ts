import type { Catalog } from './catalog'
import { randomSlug } from './puzzle'
import { EMPTY_STATS, type Stats } from './stats'

/** From the version with one class each day. Puzzle 1 was on this UTC day. */
const OLD_DAILY_KEY = 'l2dle:daily'
const OLD_FIRST_DAY = 20812

/** The storage needs only the key and the check for a known slug. */
type Source = Pick<Catalog, 'storageKey'> & { find: (slug: string) => unknown }

export interface MainGame {
  puzzle: number
  answer: string
  guesses: string[]
  /** Hour of the last guess. After a win, the next puzzle is available in a different hour. */
  hour?: number
}

export type PracticeGame = Omit<MainGame, 'puzzle'>

type Json = Record<string, unknown>

export function read(key: string): Json | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? 'null')
    return typeof value === 'object' && value !== null ? (value as Json) : null
  } catch {
    return null
  }
}

export function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage is full or blocked. The game continues without a saved state.
  }
}

const USER_KEY = 'l2dle:user'
export const MAX_USERNAME = 16

export const cleanUsername = (value: string): string => value.trim().replace(/\s+/g, ' ').slice(0, MAX_USERNAME)

/**
 * The player of this tab. It stays in memory, because a different tab can log in a different
 * player, and this tab must not write into the progress of that player.
 */
let player: string | null = null

/** Each player has separate keys. Upper and lower case letters are the same player. */
const playerKey = (key: string, name = player): string => (name === null ? key : `${key}@${name.toLowerCase()}`)

/** All keys from the version without players. */
const SHARED_KEYS = [
  OLD_DAILY_KEY,
  ...['l2dle', 'l2dle:items', 'l2dle:music'].flatMap((key) => [`${key}:game`, `${key}:practice`, `${key}:stats`]),
]

/** The first player gets the progress from the version without players. Then the shared keys are gone. */
function moveSharedProgress(name: string): void {
  try {
    for (const key of SHARED_KEYS) {
      const value = localStorage.getItem(key)
      const target = playerKey(key, name)
      if (value === null || localStorage.getItem(target) !== null) continue
      localStorage.setItem(target, value)
      localStorage.removeItem(key)
    }
  } catch {
    // Storage is full or blocked. The shared keys that remain are not changed.
  }
}

function setPlayer(name: string | null): void {
  player = name
  if (name !== null) moveSharedProgress(name)
}

/** The name of the player, or null if nobody is logged in. There is no password and no server. */
export function loadUsername(): string | null {
  const saved = read(USER_KEY)?.name
  const name = (typeof saved === 'string' && cleanUsername(saved)) || null
  setPlayer(name)
  return name
}

export function saveUsername(name: string | null): void {
  write(USER_KEY, name === null ? null : { name })
  setPlayer(name)
}

const cleanGuesses = (source: Source, value: unknown): string[] =>
  Array.isArray(value)
    ? [...new Set(value.filter((s): s is string => typeof s === 'string' && !!source.find(s)))]
    : []

const cleanHour = (value: unknown): number | undefined => (Number.isInteger(value) ? (value as number) : undefined)

const isPuzzle = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1

/** Without a saved answer, a new round starts with a random answer. The number of the puzzle stays. */
export function loadGame(source: Source & Pick<Catalog, 'slugs'>): MainGame {
  const saved = read(playerKey(`${source.storageKey}:game`))
  const puzzle = isPuzzle(saved?.puzzle) ? saved.puzzle : oldDailyPuzzle(source)
  return typeof saved?.answer === 'string' && source.find(saved.answer)
    ? { puzzle, answer: saved.answer, guesses: cleanGuesses(source, saved.guesses), hour: cleanHour(saved.hour) }
    : { puzzle, answer: randomSlug(source.slugs), guesses: [] }
}

function oldDailyPuzzle(source: Source): number {
  const old = source.storageKey === 'l2dle' ? read(playerKey(OLD_DAILY_KEY)) : null
  const puzzle = Number(old?.day) - OLD_FIRST_DAY + 1
  return isPuzzle(puzzle) ? puzzle : 1
}

export const saveGame = (source: Source, game: MainGame): void =>
  write(playerKey(`${source.storageKey}:game`), game)

export function loadPractice(source: Source): PracticeGame | null {
  const saved = read(playerKey(`${source.storageKey}:practice`))
  return typeof saved?.answer === 'string' && source.find(saved.answer)
    ? { answer: saved.answer, guesses: cleanGuesses(source, saved.guesses), hour: cleanHour(saved.hour) }
    : null
}

export const savePractice = (source: Source, game: PracticeGame): void =>
  write(playerKey(`${source.storageKey}:practice`), game)

export function loadStats(source: Source): Stats {
  const saved = read(playerKey(`${source.storageKey}:stats`))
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
  write(playerKey(`${source.storageKey}:stats`), stats)
