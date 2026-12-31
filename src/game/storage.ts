import type { Catalog } from './catalog'
import type { Prize } from './enchant'
import type { Mace } from './maces'
import { dailySlug, puzzleNumber, puzzleRound, utcDay } from './puzzle'
import { EMPTY_STATS, type Stats } from './stats'

/** The storage needs only the key and the check for a known slug. */
type Source = Pick<Catalog, 'storageKey'> & { find: (slug: string) => unknown }

/** A source of puzzles that are the same for all players. */
export type DailySource = Source & Pick<Catalog, 'slugs'>

export interface MainGame {
  /** Number of this puzzle. All players have the same number. */
  puzzle: number
  answer: string
  guesses: string[]
  /** `puzzleRound` of the last guess. After a win, the next puzzle is available in a different round. */
  day?: number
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

const cleanDay = (value: unknown): number | undefined => (Number.isInteger(value) ? (value as number) : undefined)

const isPuzzle = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 1

/** The puzzle of this day. It is the same for all players. */
export const newGame = (source: DailySource, day: number = utcDay()): MainGame => ({
  puzzle: puzzleNumber(day),
  answer: dailySlug(source.slugs, source.storageKey, puzzleRound(day)),
  guesses: [],
})

/** The saved game can be from an earlier day. `useGame` replaces it if necessary. */
export function loadGame(source: DailySource): MainGame {
  const saved = read(playerKey(`${source.storageKey}:game`))
  // A game with an hour is from the version with hourly puzzles, which had different puzzle numbers.
  return isPuzzle(saved?.puzzle) &&
    saved.hour === undefined &&
    typeof saved.answer === 'string' &&
    source.slugs.includes(saved.answer)
    ? {
        puzzle: saved.puzzle,
        answer: saved.answer,
        guesses: cleanGuesses(source, saved.guesses),
        day: cleanDay(saved.day),
      }
    : newGame(source)
}

export const saveGame = (source: Source, game: MainGame): void =>
  write(playerKey(`${source.storageKey}:game`), game)

export function loadPractice(source: Source): PracticeGame | null {
  const saved = read(playerKey(`${source.storageKey}:practice`))
  return typeof saved?.answer === 'string' && source.find(saved.answer)
    ? { answer: saved.answer, guesses: cleanGuesses(source, saved.guesses), day: cleanDay(saved.day) }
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

const USED_SCROLLS_KEY = 'l2dle:used-scrolls'
// The old key `l2dle:prizes` does not have the prizes from before 2026-12-31.
const PRIZES_KEY = 'l2dle:all-prizes'

/** The number of scrolls that the player used. It also gives the level of the weapon. */
export function loadUsedScrolls(): number {
  const used = read(playerKey(USED_SCROLLS_KEY))?.used
  return Number.isInteger(used) && (used as number) >= 0 ? (used as number) : 0
}

export const saveUsedScrolls = (used: number): void => write(playerKey(USED_SCROLLS_KEY), { used, name: player })

/** The players of this browser who used a scroll. */
export function loadLocalMaces(): Mace[] {
  const prefix = `${USED_SCROLLS_KEY}@`
  try {
    return Object.keys(localStorage)
      .filter((key) => key.startsWith(prefix))
      .flatMap((key) => {
        const saved = read(key)
        const used = saved?.used
        if (!Number.isInteger(used) || (used as number) < 1) return []
        // The first version did not save the name.
        return [{ name: typeof saved?.name === 'string' ? saved.name : key.slice(prefix.length), used: used as number }]
      })
  } catch {
    return []
  }
}

/** The prizes from the shared scoreboard for all days before `nextDay`. */
export interface PrizeCache {
  nextDay: number
  prizes: Prize[]
}

export function loadPrizeCache(): PrizeCache | null {
  const saved = read(playerKey(PRIZES_KEY))
  return Number.isInteger(saved?.nextDay) && Array.isArray(saved?.prizes) ? (saved as unknown as PrizeCache) : null
}

export const savePrizeCache = (cache: PrizeCache): void => write(playerKey(PRIZES_KEY), cache)
