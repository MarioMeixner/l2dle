/** Number of the UTC day since 1970-01-01. Only the streak uses it. */
export const utcDay = (now: number = Date.now()): number => Math.floor(now / 86_400_000)

export const HOUR_MS = 3_600_000

/** Number of the hour since 1970-01-01 UTC. Each mode permits one win in each hour. */
export const utcHour = (now: number = Date.now()): number => Math.floor(now / HOUR_MS)

/** Puzzle 1 was in this hour. All players have the same puzzle number. */
const FIRST_HOUR = Date.UTC(2026, 11, 26) / HOUR_MS

export const puzzleNumber = (hour: number = utcHour()): number => hour - FIRST_HOUR + 1

/** A generator of numbers from 0 to 1. The same seed always gives the same numbers (FNV-1a and mulberry32). */
function seededRandom(seed: string): () => number {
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
 * The answer of one hour. It uses only the arguments, so all players get the same answer without a server.
 * Each cycle contains each slug one time, in a different order. Two hours in a row never have the same answer.
 */
export function hourlySlug(slugs: readonly string[], seed: string, hour: number = utcHour()): string {
  const size = slugs.length
  if (size < 3) return slugs[hour % size] ?? ''
  const cycle = Math.floor(hour / size)
  const order = shuffle(slugs, `${seed}:${cycle}`)
  if (order[0] === shuffle(slugs, `${seed}:${cycle - 1}`).at(-1)) [order[0], order[1]] = [order[1]!, order[0]!]
  return order[hour % size]!
}

/** A random answer for the practice that is different from the previous answer. */
export function randomSlug(slugs: readonly string[], previous?: string, random: () => number = Math.random): string {
  const pool = slugs.filter((slug) => slug !== previous)
  return pool[Math.floor(random() * pool.length)]!
}
