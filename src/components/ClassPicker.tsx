import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { L2Class } from '../data/classes'
import { searchClasses } from '../game/search'
import { ClassIcon } from './ClassIcon'

interface Props {
  guesses: readonly string[]
  disabled: boolean
  onPick: (slug: string) => void
}

export function ClassPicker({ guesses, disabled, onPick }: Props) {
  const id = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const options = searchClasses(query, guesses)
  const expanded = open && !disabled
  const current = options[active]

  useEffect(() => {
    if (expanded) listRef.current?.querySelector('[aria-selected=true]')?.scrollIntoView?.({ block: 'nearest' })
  }, [expanded, active])

  function pick(cls: L2Class) {
    onPick(cls.slug)
    setQuery('')
    setActive(0)
    setOpen(false)
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!expanded) return setOpen(true)
      if (!options.length) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActive((active + step + options.length) % options.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (expanded && current) pick(current)
      else setOpen(true)
    } else if (event.key === 'Escape') {
      if (expanded) setOpen(false)
      else setQuery('')
    }
  }

  return (
    <div className="relative mx-auto w-full max-w-md text-left">
      <input
        type="text"
        role="combobox"
        aria-label="Tipni si classu"
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={expanded && current ? `${id}-${current.slug}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        placeholder="Napíš názov classy"
        disabled={disabled}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className="well w-full px-3 py-2.5 text-base placeholder:text-label disabled:opacity-60"
      />
      {expanded && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          aria-label="Classy"
          // Keep the focus in the input when the user touches the list.
          onMouseDown={(event) => event.preventDefault()}
          className="window absolute inset-x-0 top-full z-20 mt-1.5 max-h-80 overflow-y-auto bg-ink"
        >
          {options.map((cls, index) => (
            <li
              key={cls.slug}
              id={`${id}-${cls.slug}`}
              role="option"
              aria-selected={index === active}
              onMouseMove={() => index !== active && setActive(index)}
              onClick={() => pick(cls)}
              className="flex cursor-pointer items-center gap-3 px-2 py-1.5 aria-selected:bg-row aria-selected:text-gold"
            >
              <ClassIcon cls={cls} className="slot size-9 shrink-0" />
              {cls.name}
            </li>
          ))}
          {!options.length && (
            <li role="option" aria-disabled="true" aria-selected="false" className="px-4 py-3 text-label">
              Žiadna zostávajúca classa neobsahuje „{query.trim()}“. Skontroluj názov.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
