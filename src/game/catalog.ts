import type { ComponentType } from 'react'

export type Result = 'exact' | 'partial' | 'wrong'

export interface Entry {
  slug: string
  name: string
}

/** One attribute of a guess, compared with the answer. */
export interface Tile {
  label: string
  value: string
  result: Result
  /** Only for ordered values: the answer is higher or lower than the guess. */
  hint?: 'higher' | 'lower'
}

/** Everything that the shared game needs to know about one kind of puzzle. */
export interface Catalog<T extends Entry = Entry> {
  /** Prefix of the localStorage keys. Do not change it: players lose their progress. */
  storageKey: string
  /** Sorted by name. */
  entries: readonly T[]
  slugs: readonly string[]
  find: (slug: string) => T | undefined
  columns: readonly string[]
  /** The results that `compare` can give, for the legend. */
  results: readonly Result[]
  compare: (guess: T, answer: T) => Tile[]
  Icon: ComponentType<{ entry: T; className: string }>
  /** Large picture for the victory card. Without it, the card shows the icon above the name. */
  Card?: ComponentType<{ entry: T }>
  text: {
    share: string
    intro: string
    column: string
    list: string
    pick: string
    placeholder: string
    noMatch: (query: string) => string
    next: string
    solved: string
  }
}

type Definition<T extends Entry> = Omit<Catalog<T>, 'entries' | 'slugs' | 'find'> & { entries: readonly T[] }

export function createCatalog<T extends Entry>(definition: Definition<T>): Catalog<T> {
  const bySlug = new Map(definition.entries.map((entry) => [entry.slug, entry]))
  return {
    ...definition,
    entries: definition.entries.toSorted((a, b) => a.name.localeCompare(b.name)),
    slugs: [...bySlug.keys()],
    find: (slug) => bySlug.get(slug),
  }
}

export function getEntry<T extends Entry>(catalog: Catalog<T>, slug: string): T {
  const entry = catalog.find(slug)
  if (!entry) throw new Error(`Unknown entry: ${slug}`)
  return entry
}

/** Some items have the same attributes. The player cannot tell them apart, so each of them wins. */
export const isWin = <T extends Entry>(catalog: Catalog<T>, guess: string, answer: string): boolean =>
  guess === answer ||
  catalog.compare(getEntry(catalog, guess), getEntry(catalog, answer)).every((tile) => tile.result === 'exact')
