import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test } from 'vitest'
import { App } from '../src/App'
import { CLASS_GAME } from '../src/catalogs'
import { getClass } from '../src/data/classes'
import { findTown } from '../src/data/towns'
import { musicSource } from '../src/game/music'
import { loadScores, recordScore } from '../src/game/scores'
import { loadGame, saveUsername } from '../src/game/storage'

const NOON = Date.UTC(2027, 0, 10, 12)
const DAY = 86_400_000

beforeEach(() => localStorage.clear())
afterEach(cleanup)

const names = (now = NOON) => loadScores('classes', now).map((score) => score.name)

test('sorts by guesses, then wins, then time', () => {
  recordScore('classes', 'Late', 3, NOON + 2)
  recordScore('classes', 'Early', 3, NOON + 1)
  recordScore('classes', 'Winner', 2, NOON + 3)
  recordScore('classes', 'Busy', 3, NOON + 4)
  recordScore('classes', 'Busy', 9, NOON + 5)
  expect(names(NOON + 6)).toEqual(['Winner', 'Busy', 'Early', 'Late'])
})

test('keeps the best result of a player, and ignores the letter case', () => {
  recordScore('classes', 'Tester', 5, NOON)
  recordScore('classes', 'tester', 2, NOON + 1)
  recordScore('classes', 'Tester', 7, NOON + 2)
  expect(loadScores('classes', NOON)).toEqual([{ mode: 'classes', name: 'Tester', best: 2, wins: 3, at: NOON + 1 }])
})

test('modes and days are separate', () => {
  recordScore('classes', 'A', 1, NOON)
  recordScore('items', 'B', 1, NOON)
  expect(names()).toEqual(['A'])
  expect(names(NOON + DAY)).toEqual([])
  recordScore('classes', 'C', 4, NOON + DAY)
  expect(names(NOON + DAY)).toEqual(['C'])
})

test('damaged scores do not break the table', () => {
  localStorage.setItem('l2dle:scores', JSON.stringify({ day: NOON / DAY - 0.5, scores: [null, 5, { mode: 'classes' }] }))
  expect(names()).toEqual([])
})

async function start(mode: string) {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('radio', { name: mode }))
  await user.click(screen.getByRole('button', { name: 'OK' }))
  return user
}
const rows = () =>
  within(screen.getByRole('table'))
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell').map((cell) => cell.textContent))

test('a win updates the table immediately', async () => {
  recordScore('classes', 'Druhy', 2)
  saveUsername('mdfk')
  const user = await start('Classy')
  expect(rows()).toEqual([['1.', 'Druhy', '2', '1']])
  await user.type(screen.getByRole('combobox'), `${getClass(loadGame(CLASS_GAME).answer).name}{Enter}`)
  expect(rows()).toEqual([['1.', 'mdfk', '1', '1'], ['2.', 'Druhy', '2', '1']])
})

test('a music win updates the table, and practice has no table', async () => {
  saveUsername('mdfk')
  const user = await start('Hudba')
  expect(screen.getByText(/Dnes ešte nikto nevyhral/)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: findTown(loadGame(musicSource()).answer)!.name }))
  expect(rows()).toEqual([['1.', 'mdfk', '1', '1']])
  cleanup()
  await start('Tréning')
  expect(screen.queryByRole('heading', { name: 'Dnešné skóre' })).toBeNull()
})
