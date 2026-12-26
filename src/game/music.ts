import { findTown, townsWithTrack } from '../data/towns'
import { loadPractice, savePractice, type PracticeGame } from './storage'

/** Track name -> URL of the audio file. */
export type Tracks = Readonly<Record<string, string>>

/** Finds the track name in each path. Ignores a file that belongs to no town. */
export function tracksFromFiles(files: Record<string, string>): Tracks {
  return Object.fromEntries(
    Object.entries(files)
      .map(([path, url]) => [path.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), url] as const)
      .filter(([track]) => townsWithTrack(track).length > 0),
  )
}

/** Vite finds the files when it builds the page, so the quiz never plays a missing file. */
export const TRACKS = tracksFromFiles(
  import.meta.glob<string>('../assets/music/*.{mp3,ogg,m4a}', { eager: true, query: '?url', import: 'default' }),
)

/** Selects a track. It repeats the previous track only if there is no other track. */
export function randomTrack(tracks: Tracks, previous?: string, random: () => number = Math.random): string | null {
  const all = Object.keys(tracks)
  const others = all.filter((track) => track !== previous)
  const pool = others.length ? others : all
  return pool[Math.floor(random() * pool.length)] ?? null
}

/** The answer is a track name. The guesses are town slugs. */
export type MusicState = PracticeGame

const SOURCE = {
  storageKey: 'l2dle:music',
  find: (slug: string) => findTown(slug) ?? townsWithTrack(slug)[0],
}

export const loadMusic = (): MusicState | null => loadPractice(SOURCE)
export const saveMusic = (game: MusicState): void => savePractice(SOURCE, game)

export const isCorrectTown = (slug: string, track: string): boolean => findTown(slug)?.track === track
