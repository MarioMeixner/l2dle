import { CLASSES, type L2Class } from '../data/classes'

const SORTED = [...CLASSES].sort((a, b) => a.name.localeCompare(b.name))

/** Names with a word that starts with the query come first, then other matches. */
export function searchClasses(query: string, guessed: readonly string[]): L2Class[] {
  const q = query.trim().toLowerCase()
  const open = SORTED.filter((c) => !guessed.includes(c.slug))
  if (!q) return open
  const starts = (c: L2Class) => ` ${c.name.toLowerCase()}`.includes(` ${q}`)
  const matches = open.filter((c) => c.name.toLowerCase().includes(q))
  return [...matches.filter(starts), ...matches.filter((c) => !starts(c))]
}
