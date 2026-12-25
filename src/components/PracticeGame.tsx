import { useEffect, useState } from 'react'
import { randomSlug } from '../game/daily'
import { loadPractice, savePractice } from '../game/storage'
import { Game } from './Game'

export function PracticeGame() {
  const [game, setGame] = useState(() => loadPractice() ?? { answer: randomSlug(), guesses: [] })
  useEffect(() => savePractice(game), [game])

  return (
    <Game
      key={game.answer}
      answerSlug={game.answer}
      guesses={game.guesses}
      onGuess={(slug) => setGame((g) => ({ ...g, guesses: [...g.guesses, slug] }))}
    >
      <div>
        <button type="button" className="button" onClick={() => setGame({ answer: randomSlug(game.answer), guesses: [] })}>
          Hrať ďalšiu classu
        </button>
      </div>
    </Game>
  )
}
