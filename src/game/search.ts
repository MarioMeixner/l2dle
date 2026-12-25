import type { Entry } from './catalog'

/** Names with a word that starts with the query come first, then other matches. */
export function search<T extends Entry>(entries: readonly T[], query: string, guessed: readonly string[]): T[] {
  const q = query.trim().toLowerCase()
  const open = entries.filter((entry) => !guessed.includes(entry.slug))
  if (!q) return open
  const starts = (entry: T) => ` ${entry.name.toLowerCase()}`.includes(` ${q}`)
  const matches = open.filter((entry) => entry.name.toLowerCase().includes(q))
  return [...matches.filter(starts), ...matches.filter((entry) => !starts(entry))]
}
