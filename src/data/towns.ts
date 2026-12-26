export interface Town {
  /** Also the file name in src/assets/music, without the extension. */
  slug: string
  name: string
}

const define = (name: string): Town => ({ slug: name.toLowerCase().replaceAll(' ', '-'), name })

/** The towns of Interlude that have music in the quiz. Floran and Schuttgart are not in the quiz. */
export const TOWNS: readonly Town[] = [
  define('Talking Island'),
  define('Elven Village'),
  define('Dark Elven Village'),
  define('Orc Village'),
  define('Dwarven Village'),
  define('Gludin'),
  define('Gludio'),
  define('Dion'),
  define('Giran'),
  define('Oren'),
  define('Hunters Village'),
  define('Heine'),
  define('Aden'),
  define('Rune'),
  define('Goddard'),
]

const BY_SLUG = new Map(TOWNS.map((t) => [t.slug, t]))

export const findTown = (slug: string): Town | undefined => BY_SLUG.get(slug)
