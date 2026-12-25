/** Number of the UTC day since 1970-01-01. Only the streak uses it. */
export const utcDay = (now: number = Date.now()): number => Math.floor(now / 86_400_000)

function mulberry32(seed: number): () => number {
  let a = seed | 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

function shuffled(slugs: readonly string[], cycle: number): string[] {
  const random = mulberry32(Math.imul(cycle + 1, 0x9e3779b1) ^ 0x4c32)
  const order = [...slugs]
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  return order
}

function cycleOrder(slugs: readonly string[], cycle: number): string[] {
  const order = shuffled(slugs, cycle)
  // Do not show the last answer of a cycle again in the next puzzle.
  // The swap never touches the last item, so the raw previous order is sufficient.
  if (order[0] === shuffled(slugs, cycle - 1).at(-1)) {
    ;[order[0], order[1]] = [order[1]!, order[0]!]
  }
  return order
}

/** The answer of puzzle 1, 2, 3 and so on. No answer repeats before the player gets all of them. */
export function puzzleSlug(slugs: readonly string[], puzzle: number): string {
  const index = puzzle - 1
  const cycle = Math.floor(index / slugs.length)
  return cycleOrder(slugs, cycle)[index - cycle * slugs.length]!
}

export function randomSlug(slugs: readonly string[], previous?: string, random: () => number = Math.random): string {
  const pool = slugs.filter((slug) => slug !== previous)
  return pool[Math.floor(random() * pool.length)]!
}
