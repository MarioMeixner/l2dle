import { CharacterCard } from '../components/CharacterCard'
import { characterKey, LOGO_POSITIONS } from '../config/victoryCard'
import { CLASSES } from '../data/classes'

const keys = Object.keys(LOGO_POSITIONS) as (keyof typeof LOGO_POSITIONS)[]

/** All 9 character images with a logo. Use it to adjust src/config/victoryCard.ts. */
export default function CardPreview() {
  return (
    <main className="grid grid-cols-2 gap-4 p-4 md:grid-cols-3 lg:grid-cols-5">
      {keys.map((key) => (
        <figure key={key}>
          <CharacterCard entry={CLASSES.find((c) => characterKey(c) === key)!} />
          <figcaption className="text-base">
            {key}: {JSON.stringify(LOGO_POSITIONS[key])}
          </figcaption>
        </figure>
      ))}
    </main>
  )
}
