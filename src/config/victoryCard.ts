import type { ClassType, L2Class, Race } from '../data/classes'

type Slugify<S extends string> = S extends `${infer A} ${infer B}` ? `${Lowercase<A>}-${Lowercase<B>}` : Lowercase<S>
/** Dwarves have no mystic classes. */
export type CharacterKey = Exclude<`${Slugify<Race>}-${Slugify<ClassType>}`, 'dwarf-mystic'>

export interface LogoPosition {
  /** Center of the logo, in % of the image width. Use the center of the head. */
  x: number
  /** Center of the logo, in % of the image height. Use the neck or the chest. */
  y: number
  /** Width of the logo, in % of the image width. */
  size: number
}

/**
 * Logo position for each character image.
 * The values fit the SVG placeholders. Adjust them when you add the real images:
 * run `npm run dev` and open http://localhost:5173/?preview=cards
 */
export const LOGO_POSITIONS: Record<CharacterKey, LogoPosition> = {
  'human-fighter': { x: 50, y: 41.5, size: 24 },
  'human-mystic': { x: 46, y: 39.5, size: 24 },
  'elf-fighter': { x: 54, y: 37, size: 24 },
  'elf-mystic': { x: 48.3, y: 36.5, size: 24 },
  'dark-elf-fighter': { x: 46.7, y: 37.5, size: 24 },
  'dark-elf-mystic': { x: 52.7, y: 37, size: 24 },
  'orc-fighter': { x: 50, y: 41.5, size: 26 },
  'orc-mystic': { x: 53.3, y: 41, size: 24 },
  'dwarf-fighter': { x: 49.3, y: 61, size: 24 },
}

export const characterKey = (c: Pick<L2Class, 'race' | 'type'>): CharacterKey =>
  `${c.race} ${c.type}`.toLowerCase().replaceAll(' ', '-') as CharacterKey

export const characterImage = (key: CharacterKey): string =>
  `${import.meta.env.BASE_URL}images/characters/${key}.webp`

export const classImage = (slug: string): string => `${import.meta.env.BASE_URL}images/classes/${slug}.webp`
