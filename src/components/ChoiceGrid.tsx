import type { ReactNode } from 'react'

export interface Choice {
  slug: string
  name: string
  icon?: ReactNode
}

interface Props {
  label: string
  choices: readonly Choice[]
  guesses: readonly string[]
  /** The correct choice, or null before the win. */
  solution: string | null
  onPick: (slug: string) => void
}

/** One button for each possible answer. A guessed button shows only if it is correct. */
export function ChoiceGrid({ label, choices, guesses, solution, onPick }: Props) {
  return (
    <ul aria-label={label} className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {choices.map(({ slug, name, icon }) => {
        const guessed = guesses.includes(slug)
        const correct = slug === solution
        const result = correct ? 'exact' : guessed ? 'wrong' : undefined
        return (
          <li key={slug}>
            <button
              type="button"
              disabled={solution !== null || guessed}
              data-result={result}
              onClick={() => onPick(slug)}
              className={`h-full min-h-12 w-full px-2 py-1.5 disabled:cursor-default ${
                icon ? 'flex items-center gap-2 text-left' : ''
              } ${result ? 'tile text-white' : 'button min-w-0 disabled:opacity-50'}`}
            >
              {icon}
              <span>
                {name}
                {result && (
                  <>
                    <span aria-hidden="true"> {correct ? '✓' : '✕'}</span>
                    <span className="sr-only">{correct ? ' (správne)' : ' (nesprávne)'}</span>
                  </>
                )}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
