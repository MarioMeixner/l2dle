import { getClass } from '../data/classes'
import { compareClasses, type Result } from './compare'

const EMOJI: Record<Result, string> = { exact: '🟩', partial: '🟧', wrong: '🟥' }
const MAX_ROWS = 10

export const solvedText = (guesses: number): string => `uhádnuté na ${guesses}. pokus`

/** The text contains no class names and no attribute values. */
export function shareText(puzzle: number, guesses: readonly string[], answer: string, url: string): string {
  const target = getClass(answer)
  const rows = guesses.map((slug) =>
    compareClasses(getClass(slug), target)
      .map((result) => EMOJI[result])
      .join(''),
  )
  const hidden = Math.max(0, rows.length - MAX_ROWS)
  return [
    `L2dle #${puzzle}: ${solvedText(guesses.length)}`,
    ...(hidden ? [`(+${hidden} skorších)`] : []),
    ...rows.slice(hidden),
    url,
  ].join('\n')
}
