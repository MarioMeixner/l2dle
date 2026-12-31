import { DAY_MS, seededRandom, utcDay } from './puzzle'
import { addWin, isSamePlayer, sortScores, type Score, type ScoreMode } from './scores'

/** The first day with a prize. The wins before it do not count. */
export const FIRST_PRIZE_DAY = Date.UTC(2026, 11, 31) / DAY_MS

/** The chance of the player in first place to get a scroll. */
export const SCROLL_CHANCE = 0.75

/** Up to this level, an enchant never fails. */
export const SAFE_LEVEL = 3

/** One win of one player. */
export interface Win {
  mode: ScoreMode
  name: string
  guesses: number
  /** In milliseconds. */
  at: number
}

/** A puzzle in which the player was first at the end of the day. */
export interface Prize {
  mode: ScoreMode
  day: number
  /** False: the player was first, but had no luck. */
  scroll: boolean
}

/*
 * All random numbers come from the name, so there is no server state. A player who deletes the
 * storage or uses a different browser gets the same prizes and the same enchant results again.
 */
const roll = (...parts: (string | number)[]): number => seededRandom(parts.join(':').toLowerCase())()

/** The chance for the next level. These are the rates of a magic weapon in Interlude. */
export function enchantChance(level: number): number {
  if (level < SAFE_LEVEL) return 1
  return level < 15 ? 0.4 : 0.2
}

/** The first places of the player on the days that are over. The order is the same as in the scoreboard. */
export function findPrizes(wins: readonly Win[], name: string, today: number = utcDay()): Prize[] {
  const boards = new Map<string, Score[]>()
  for (const win of [...wins].sort((a, b) => a.at - b.at)) {
    const day = utcDay(win.at)
    if (day < FIRST_PRIZE_DAY || day >= today) continue
    const key = `${day}:${win.mode}`
    boards.set(key, addWin(boards.get(key) ?? [], win.mode, win.name, win.guesses, win.at))
  }
  return [...boards.values()].flatMap((scores) => {
    const first = sortScores(scores)[0]!
    if (!isSamePlayer(first.name, name)) return []
    const day = utcDay(first.at)
    return [{ mode: first.mode, day, scroll: roll('scroll', name, first.mode, day) < SCROLL_CHANCE }]
  })
}

/** The level after one blessed scroll. A failure sets the level to 0, but the weapon stays. */
const nextLevel = (name: string, level: number, scroll: number): number =>
  roll('enchant', name, scroll) < enchantChance(level) ? level + 1 : 0

/** The level of the weapon after this number of used scrolls. */
export function weaponLevel(name: string, used: number): number {
  let level = 0
  for (let scroll = 1; scroll <= used; scroll++) level = nextLevel(name, level, scroll)
  return level
}

/** Arcana Mace. Above the safe level, each level adds two times more. */
export function weaponStats(level: number): { pAtk: number; mAtk: number } {
  const steps = level + Math.max(0, level - SAFE_LEVEL)
  return { pAtk: 225 + 5 * steps, mAtk: 175 + 4 * steps }
}

export interface Glow {
  color: 'blue' | 'red'
  /** From 0 to 1. */
  power: number
  /** The particles start later than the aura. */
  particles: boolean
}

/** As in the game: a blue aura from +4, particles from +7, and red from +16. */
export function weaponGlow(level: number): Glow | null {
  if (level < 4) return null
  return level < 16
    ? { color: 'blue', power: 0.3 + (0.7 * (level - 4)) / 11, particles: level >= 7 }
    : { color: 'red', power: Math.min(1, 0.8 + (level - 16) * 0.05), particles: true }
}
