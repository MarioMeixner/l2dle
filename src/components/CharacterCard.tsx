import { useState } from 'react'
import { characterImage, characterKey, LOGO_POSITIONS } from '../config/victoryCard'
import type { L2Class } from '../data/classes'
import { ClassIcon } from './ClassIcon'
import { CharacterPlaceholder } from './placeholders'
import { SmartImage } from './SmartImage'

/**
 * The frame has the exact size of the image, without a crop.
 * Thus the logo position in % is correct at every width.
 */
export function CharacterCard({ entry }: { entry: L2Class }) {
  const [ready, setReady] = useState(false)
  const key = characterKey(entry)
  const { x, y, size } = LOGO_POSITIONS[key]
  return (
    <div className="relative overflow-hidden" data-testid="character-card">
      <div className={ready ? 'hero-reveal' : 'opacity-0'}>
        <SmartImage
          src={characterImage(key)}
          alt={`${entry.race} ${entry.type}`}
          className="h-auto w-full"
          placeholder={<CharacterPlaceholder id={key} />}
          onReady={() => setReady(true)}
        />
      </div>
      {ready && (
        <div
          className="absolute aspect-square -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }}
        >
          <div className="logo-halo halo-reveal absolute -inset-1/2 rounded-full" />
          <div className="logo logo-reveal relative h-full w-full">
            <ClassIcon entry={entry} className="h-full w-full" />
          </div>
        </div>
      )}
    </div>
  )
}
