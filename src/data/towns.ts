export interface Town {
  slug: string
  name: string
  /** File name in src/assets/music, without the extension. Towns with the same music share a track. */
  track: string
}

const define = (name: string, track?: string): Town => {
  const slug = name.toLowerCase().replaceAll(' ', '-')
  return { slug, name, track: track ?? slug }
}

/** The 17 towns of Interlude. */
export const TOWNS: readonly Town[] = [
  define('Talking Island'),
  define('Elven Village'),
  define('Dark Elven Village'),
  define('Orc Village'),
  define('Dwarven Village'),
  define('Gludin'),
  define('Gludio'),
  define('Dion'),
  define('Floran'),
  define('Giran'),
  define('Oren'),
  define('Hunters Village'),
  define('Heine'),
  define('Aden'),
  define('Rune'),
  define('Goddard', 'goddard-schuttgart'), // TODO: verify that the two towns share the music
  define('Schuttgart', 'goddard-schuttgart'),
]

const BY_SLUG = new Map(TOWNS.map((t) => [t.slug, t]))

export const findTown = (slug: string): Town | undefined => BY_SLUG.get(slug)

export const townsWithTrack = (track: string): Town[] => TOWNS.filter((t) => t.track === track)
