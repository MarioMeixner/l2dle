import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { MusicGame } from '../src/components/MusicGame'
import { TOWNS } from '../src/data/towns'
import { isCorrectTown, loadMusic, randomTrack, saveMusic, tracksFromFiles } from '../src/game/music'

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const TRACKS = { giran: '/giran.mp3', aden: '/aden.mp3' }
const town = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name: new RegExp(`^${name}`) })

test('there are 17 different towns', () => {
  expect(new Set(TOWNS.map((t) => t.slug)).size).toBe(17)
})

test('only files with the name of a track are in the quiz', () => {
  expect(tracksFromFiles({ '../assets/music/giran.mp3': '/a', '../assets/music/login.ogg': '/b' })).toEqual({ giran: '/a' })
})

test('a track does not repeat, unless it is the only one', () => {
  expect(randomTrack(TRACKS, 'giran', () => 0)).toBe('aden')
  expect(randomTrack({ giran: '/a' }, 'giran')).toBe('giran')
  expect(randomTrack({})).toBeNull()
})

test('towns with the same music are both correct', () => {
  expect(isCorrectTown('goddard', 'goddard-schuttgart')).toBe(true)
  expect(isCorrectTown('schuttgart', 'goddard-schuttgart')).toBe(true)
  expect(isCorrectTown('giran', 'goddard-schuttgart')).toBe(false)
})

test('wrong guess, reload, win and next track', async () => {
  saveMusic({ answer: 'giran', guesses: [] })
  const user = userEvent.setup()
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

  await user.click(screen.getByRole('button', { name: 'Hrať ďalšiu hudbu' }))
  expect(loadMusic()).toEqual({ answer: 'aden', guesses: [] })
  expect(container.querySelector('audio')!.getAttribute('src')).toBe('/aden.mp3')
  expect(town('Dion').disabled).toBe(false)
})

test('a missing file starts a new round, and no files show a message', () => {
  saveMusic({ answer: 'rune', guesses: ['dion'] })
  render(<MusicGame tracks={{ giran: '/a' }} />)
  expect(loadMusic()).toEqual({ answer: 'giran', guesses: [] })
  cleanup()
  render(<MusicGame tracks={{}} />)
  expect(screen.getByText(/Hudba ešte nie je pridaná/)).toBeTruthy()
})
