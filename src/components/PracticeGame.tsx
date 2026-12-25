import { useEffect, useState } from 'react'
import type { Catalog, Entry } from '../game/catalog'
import { randomSlug } from '../game/puzzle'
import { loadPractice, savePractice } from '../game/storage'
import { Game } from './Game'

export function PracticeGame<T extends Entry>({ catalog }: { catalog: Catalog<T> }) {
  const [game, setGame] = useState(() => loadPractice(catalog) ?? { answer: randomSlug(catalog.slugs), guesses: [] })
  useEffect(() => savePractice(catalog, game), [catalog, game])

  return (
    <Game
      catalog={catalog}
      key={game.answer}
      answerSlug={game.answer}
      guesses={game.guesses}
      onGuess={(slug) => setGame((g) => ({ ...g, guesses: [...g.guesses, slug] }))}
    >
      <div>
        <button type="button" className="button" onClick={() => setGame({ answer: randomSlug(catalog.slugs, game.answer), guesses: [] })}>
          {catalog.text.next}
        </button>
      </div>
    </Game>
  )
}
