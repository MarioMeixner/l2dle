import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { MusicGame } from '../src/components/MusicGame'
import { TOWNS } from '../src/data/towns'
import { musicSource, TRACKS as FILES, tracksFromFiles } from '../src/game/music'
import { puzzleNumber, utcHour } from '../src/game/puzzle'
import { loadGame, saveGame } from '../src/game/storage'

beforeEach(() => localStorage.clear())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const TRACKS = { giran: '/giran.mp3', aden: '/aden.mp3' }
/** With two tracks, the answer is Aden in even hours and Giran in odd hours. */
const HOUR = Date.UTC(2027, 0, 10, 13)
const town = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name: new RegExp(`^${name}`) })

test('each of the 15 towns has a music file', () => {
  expect(TOWNS).toHaveLength(15)
  expect(Object.keys(FILES).sort()).toEqual(TOWNS.map((t) => t.slug).sort())
})

test('only files with the name of a track are in the quiz', () => {
  expect(tracksFromFiles({ '../assets/music/giran.mp3': '/a', '../assets/music/login.ogg': '/b' })).toEqual({ giran: '/a' })
})

test('wrong guess, reload, win and next track', async () => {
  vi.useFakeTimers({ now: HOUR, shouldAdvanceTime: true })
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const view = render(<MusicGame tracks={TRACKS} />)
  await user.click(town('Dion'))
  expect(screen.getByRole('status').textContent).toContain('Dion: nesprávne mesto')
  expect(town('Dion').disabled).toBe(true)

  view.unmount()
  const { container } = render(<MusicGame tracks={TRACKS} />)
  expect(town('Dion').disabled).toBe(true)
  await user.click(town('Giran'))
  expect(screen.getByRole('heading', { name: 'Giran' })).toBe(document.activeElement)
  expect(screen.getByText('uhádnuté na 2. pokus')).toBeTruthy()

  expect(screen.getByRole('timer')).toBeTruthy()
  vi.setSystemTime(HOUR + 3_600_000)
  await act(() => vi.advanceTimersByTimeAsync(1000))
  await user.click(screen.getByRole('button', { name: 'Hrať ďalšiu hudbu' }))
  expect(loadGame(musicSource(TRACKS))).toEqual({ puzzle: puzzleNumber(utcHour(HOUR)) + 1, answer: 'aden', guesses: [] })
  expect(container.querySelector('audio')!.getAttribute('src')).toBe('/aden.mp3')
  expect(town('Dion').disabled).toBe(false)
})

test('a missing file starts a new round, and no files show a message', () => {
  saveGame(musicSource(), { puzzle: 1, answer: 'rune', guesses: ['rune'] })
  render(<MusicGame tracks={{ giran: '/a' }} />)
  expect(loadGame(musicSource())).toMatchObject({ answer: 'giran', guesses: [] })
  cleanup()
  render(<MusicGame tracks={{}} />)
  expect(screen.getByText(/Hudba ešte nie je pridaná/)).toBeTruthy()
})
