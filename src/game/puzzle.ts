export const DAY_MS = 86_400_000

/** Number of the UTC day since 1970-01-01. */
export const utcDay = (now: number = Date.now()): number => Math.floor(now / DAY_MS)

/**
 * Add 1 to give all players a new puzzle immediately, also after a win today.
 * Never decrease it: players would get old puzzles again.
 */
const REFRESHES = 1

/** Number of the round. It increases each day and with each refresh. Each mode permits one win in each round. */
export const puzzleRound = (day: number = utcDay()): number => day + REFRESHES

/** Puzzle 1 was in this round. All players have the same puzzle number. */
const FIRST_ROUND = Date.UTC(2026, 11, 26) / DAY_MS

export const puzzleNumber = (day: number = utcDay()): number => puzzleRound(day) - FIRST_ROUND + 1

/** A generator of numbers from 0 to 1. The same seed always gives the same numbers (FNV-1a and mulberry32). */
export function seededRandom(seed: string): () => number {
  let state = 0x811c9dc5
  for (const char of seed) state = Math.imul(state ^ char.charCodeAt(0), 0x01000193)
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), state | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

function shuffle(slugs: readonly string[], seed: string): string[] {
  const random = seededRandom(seed)
  const result = [...slugs]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j]!, result[i]!]
  }
  return result
}

/**
 * The answer of one round. It uses only the arguments, so all players get the same answer without a server.
 * Each cycle contains each slug one time, in a different order. Two rounds in a row never have the same answer.
 */
export function dailySlug(slugs: readonly string[], seed: string, round: number): string {
  const size = slugs.length
  if (size < 3) return slugs[round % size] ?? ''
  const cycle = Math.floor(round / size)
  const order = shuffle(slugs, `${seed}:${cycle}`)
  if (order[0] === shuffle(slugs, `${seed}:${cycle - 1}`).at(-1)) [order[0], order[1]] = [order[1]!, order[0]!]
  return order[round % size]!
}

/** A random answer for the practice that is different from the previous answer. */
export function randomSlug(slugs: readonly string[], previous?: string, random: () => number = Math.random): string {
  const pool = slugs.filter((slug) => slug !== previous)
  return pool[Math.floor(random() * pool.length)]!
}
