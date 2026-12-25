import { CLASSES } from '../data/classes'

export const DAY_MS = 86_400_000
/** Puzzle #1. A change of this date changes every daily answer. */
const FIRST_DAY = Date.UTC(2026, 11, 25) / DAY_MS

/** The slugs are sorted, thus the order in classes.ts does not change the answers. */
const SLUGS = CLASSES.map((c) => c.slug).sort()

/** Number of the UTC day since 1970-01-01. */
export const utcDay = (now: number = Date.now()): number => Math.floor(now / DAY_MS)

export const puzzleNumber = (day: number): number => day - FIRST_DAY + 1

export const msUntilNextDay = (now: number = Date.now()): number => (utcDay(now) + 1) * DAY_MS - now

function mulberry32(seed: number): () => number {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

function shuffled(cycle: number): string[] {
  const random = mulberry32(Math.imul(cycle + 1, 0x9e3779b1) ^ 0x4c32)
  const order = [...SLUGS]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  return order
}

function cycleOrder(cycle: number): string[] {
  const order = shuffled(cycle)
  // Do not show the last class of a cycle again on the next day.
  // The swap never touches the last item, so the raw previous order is sufficient.
  if (order[0] === shuffled(cycle - 1).at(-1)) {
    ;[order[0], order[1]] = [order[1]!, order[0]!]
  }
  return order
}

/** Each cycle of 31 days contains every class one time. */
export function dailySlug(day: number): string {
  const index = day - FIRST_DAY
  const cycle = Math.floor(index / SLUGS.length)
  return cycleOrder(cycle)[index - cycle * SLUGS.length]!
}

export function randomSlug(previous?: string, random: () => number = Math.random): string {
  const pool = SLUGS.filter((slug) => slug !== previous)
  return pool[Math.floor(random() * pool.length)]!
}
