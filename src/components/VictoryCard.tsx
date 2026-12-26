import { useId, type ReactNode, type Ref } from 'react'
import { solvedText } from '../game/share'

interface Props {
  icon: ReactNode
  title: string
  guesses: number
  headingRef: Ref<HTMLHeadingElement>
  /** Extra text directly below the number of guesses. */
  note?: ReactNode
  children: ReactNode
}

/** The result after a win. All modes use it. */
export function VictoryCard({ icon, title, guesses, headingRef, note, children }: Props) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="window mx-auto w-full max-w-md">
      <div className="flex flex-col justify-center gap-5 p-5 text-center sm:p-6">
        <div className="relative mx-auto mt-2 size-24">
          <div className="logo-halo halo-reveal absolute -inset-1/4 rounded-full" />
          <div className="logo logo-reveal relative h-full w-full">{icon}</div>
        </div>
        <div>
          <h2 id={id} ref={headingRef} tabIndex={-1} className="font-display text-3xl leading-tight text-balance text-gold outline-none [text-shadow:0_2px_3px_#000]">
            {title}
          </h2>
          <p className="mt-1.5 first-letter:uppercase">{solvedText(guesses)}</p>
          {note}
        </div>
        {children}
      </div>
    </section>
  )
}
