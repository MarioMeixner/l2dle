import { getEntry, type Catalog, type Entry, type Result } from './catalog'

const EMOJI: Record<Result, string> = { exact: '🟩', partial: '🟧', wrong: '🟥' }
const MAX_ROWS = 10

export const solvedText = (guesses: number): string => `uhádnuté na ${guesses}. pokus`

/** The text contains no names and no attribute values. */
export function shareText<T extends Entry>(
  catalog: Catalog<T>,
  puzzle: number,
  guesses: readonly string[],
  answer: string,
  url: string,
): string {
  const target = getEntry(catalog, answer)
  const rows = guesses.map((slug) =>
    catalog
      .compare(getEntry(catalog, slug), target)
      .map(({ result }) => EMOJI[result])
      .join(''),
  )
  const hidden = Math.max(0, rows.length - MAX_ROWS)
  return [
    `${catalog.text.share} #${puzzle}: ${solvedText(guesses.length)}`,
    ...(hidden ? [`(+${hidden} skorších)`] : []),
    ...rows.slice(hidden),
    url,
  ].join('\n')
}
