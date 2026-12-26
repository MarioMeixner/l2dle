/** Number of the UTC day since 1970-01-01. Only the streak uses it. */
export const utcDay = (now: number = Date.now()): number => Math.floor(now / 86_400_000)

export const HOUR_MS = 3_600_000

/** Number of the hour since 1970-01-01 UTC. Each mode permits one win in each hour. */
export const utcHour = (now: number = Date.now()): number => Math.floor(now / HOUR_MS)

/** A random answer that is different from the previous answer. */
export function randomSlug(slugs: readonly string[], previous?: string, random: () => number = Math.random): string {
  const pool = slugs.filter((slug) => slug !== previous)
  return pool[Math.floor(random() * pool.length)]!
}
