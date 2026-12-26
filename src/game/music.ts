import { findTown } from '../data/towns'
import type { HourlySource } from './storage'

/** Town slug -> URL of the audio file. */
export type Tracks = Readonly<Record<string, string>>

/** Finds the town slug in each path. Ignores a file that belongs to no town. */
export function tracksFromFiles(files: Record<string, string>): Tracks {
  return Object.fromEntries(
    Object.entries(files)
      .map(([path, url]) => [path.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), url] as const)
      .filter(([slug]) => findTown(slug)),
  )
}

/** Vite finds the files when it builds the page, so the quiz never plays a missing file. */
export const TRACKS = tracksFromFiles(
  import.meta.glob<string>('../assets/music/*.{mp3,ogg,m4a}', { eager: true, query: '?url', import: 'default' }),
)

/** The answer and the guesses are town slugs. Only a town with a file can be the answer. */
export const musicSource = (tracks: Tracks = TRACKS): HourlySource => ({
  storageKey: 'l2dle:music',
  slugs: Object.keys(tracks).sort(),
  find: findTown,
})
