import type { CSSProperties } from 'react'
import { getEntry, type Catalog, type Entry, type Result } from '../game/catalog'

const RESULTS: Record<Result, { symbol: string; label: string }> = {
  exact: { symbol: '✓', label: 'Zhoda' },
  partial: { symbol: '~', label: 'Čiastočná zhoda' },
  wrong: { symbol: '✕', label: 'Nezhoda' },
}

const HINTS = {
  higher: { symbol: '▲', label: 'Hľadaná hodnota je vyššia' },
  lower: { symbol: '▼', label: 'Hľadaná hodnota je nižšia' },
} as const

/** All catalogs have 6 attributes. */
const COLUMNS = 'md:grid-cols-[minmax(0,1.5fr)_repeat(6,minmax(0,1fr))]'

const Symbol = ({ result, hint }: { result: Result; hint?: keyof typeof HINTS }) => (
  <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-black/30 text-sm leading-none font-bold">
    {hint ? HINTS[hint].symbol : RESULTS[result].symbol}
  </span>
)

export const Legend = ({ results }: { results: readonly Result[] }) => (
  <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-label">
    {results.map((result) => (
      <li key={result} className="flex items-center gap-2">
        <span className="tile p-0.5 text-white" data-result={result}>
          <Symbol result={result} />
        </span>
        {RESULTS[result].label}
      </li>
    ))}
  </ul>
)

interface RowProps<T extends Entry> {
  catalog: Catalog<T>
  guess: T
  answer: T
  animate: boolean
}

function GuessRow<T extends Entry>({ catalog, guess, answer, animate }: RowProps<T>) {
  const { Icon } = catalog
  return (
    <li className={`grid grid-cols-3 gap-1.5 ${COLUMNS}`}>
      <div className="col-span-3 flex items-center gap-3 md:col-span-1">
        <Icon entry={guess} className="slot size-10 shrink-0" />
        <span className="leading-tight font-bold text-gold">{guess.name}</span>
      </div>
      {catalog.compare(guess, answer).map(({ label, value, result, hint }, index) => (
        <div
          key={label}
          role="group"
          aria-label={`${label}: ${value}. ${RESULTS[result].label}.${hint ? ` ${HINTS[hint].label}.` : ''}`}
          data-result={result}
          style={{ '--i': index } as CSSProperties}
          className={`tile relative flex min-h-20 flex-col items-center justify-center px-1 pt-2 pb-6 text-center text-white ${animate ? 'tile-flip' : ''}`}
        >
          <span className="mb-0.5 text-xs leading-tight text-white/85 md:hidden">{label}</span>
          <span className="leading-tight text-balance">{value}</span>
          <span className="absolute right-1 bottom-1">
            <Symbol result={result} hint={hint} />
          </span>
        </div>
      ))}
    </li>
  )
}

interface Props<T extends Entry> {
  catalog: Catalog<T>
  guesses: readonly string[]
  answer: T
  /** Only this row flips. Rows from a saved game show at once. */
  animatedSlug: string | null
}

export function GuessBoard<T extends Entry>({ catalog, guesses, answer, animatedSlug }: Props<T>) {
  if (!guesses.length) return null
  return (
    <section aria-label="Tvoje tipy" className="well p-2 sm:p-3">
      <div aria-hidden="true" className={`mb-3 hidden gap-1.5 border-b border-row pb-2 text-sm text-label md:grid ${COLUMNS}`}>
        <span>{catalog.text.column}</span>
        {catalog.columns.map((label) => (
          <span key={label} className="text-center">
            {label}
          </span>
        ))}
      </div>
      <ol reversed className="flex flex-col gap-5 md:gap-2.5">
        {guesses.toReversed().map((slug) => (
          <GuessRow key={slug} catalog={catalog} guess={getEntry(catalog, slug)} answer={answer} animate={slug === animatedSlug} />
        ))}
      </ol>
    </section>
  )
}
