import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import type { Catalog, Entry } from '../game/catalog'
import { search } from '../game/search'

/** More rows make the list slow, and nobody reads hundreds of names. */
const MAX_OPTIONS = 60

interface Props<T extends Entry> {
  catalog: Catalog<T>
  guesses: readonly string[]
  disabled: boolean
  onPick: (slug: string) => void
}

export function Picker<T extends Entry>({ catalog, guesses, disabled, onPick }: Props<T>) {
  const { Icon, text } = catalog
  const id = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)

  const matches = search(catalog.entries, query, guesses)
  const options = matches.slice(0, MAX_OPTIONS)
  const expanded = open && !disabled
  const current = options[active]

  useEffect(() => {
    if (expanded) listRef.current?.querySelector('[aria-selected=true]')?.scrollIntoView?.({ block: 'nearest' })
  }, [expanded, active])

  function pick(entry: T) {
    onPick(entry.slug)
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
        aria-label={text.pick}
        aria-expanded={expanded}
        aria-controls={`${id}-list`}
        aria-autocomplete="list"
        aria-activedescendant={expanded && current ? `${id}-${current.slug}` : undefined}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="go"
        placeholder={text.placeholder}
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
          aria-label={text.list}
          // Keep the focus in the input when the user touches the list.
          onMouseDown={(event) => event.preventDefault()}
          className="window absolute inset-x-0 top-full z-20 mt-1.5 max-h-80 overflow-y-auto bg-ink"
        >
          {options.map((entry, index) => (
            <li
              key={entry.slug}
              id={`${id}-${entry.slug}`}
              role="option"
              aria-selected={index === active}
              onMouseMove={() => index !== active && setActive(index)}
              onClick={() => pick(entry)}
              className="flex cursor-pointer items-center gap-3 px-2 py-1.5 aria-selected:bg-row aria-selected:text-gold"
            >
              <Icon entry={entry} className="slot size-9 shrink-0" />
              {entry.name}
            </li>
          ))}
          {!options.length && (
            <li role="option" aria-disabled="true" aria-selected="false" className="px-4 py-3 text-label">
              {text.noMatch(query.trim())}
            </li>
          )}
          {matches.length > options.length && (
            <li role="option" aria-disabled="true" aria-selected="false" className="px-4 py-3 text-label">
              Zoznam ukazuje {options.length} z {matches.length}. Napíš časť názvu.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
