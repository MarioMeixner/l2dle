import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'
import { getClass } from '../src/data/classes'
import { dailySlug, utcDay } from '../src/game/daily'
import { loadDaily, loadPractice, loadStats } from '../src/game/storage'

const NOON = Date.UTC(2027, 0, 10, 12)
const answer = getClass(dailySlug(utcDay(NOON)))
const wrong = getClass(answer.slug === 'gladiator' ? 'tyrant' : 'gladiator')

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ now: NOON, shouldAdvanceTime: true })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const input = () => screen.getByRole('combobox')
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))

test('daily: keyboard guess, win, streak and reload', async () => {
  const user = setup()
  const view = render(<App />)

  await user.type(input(), `${wrong.name}{Enter}`)
  expect(within(screen.getByRole('region', { name: 'Tvoje tipy' })).getAllByRole('listitem')).toHaveLength(1)
  await user.type(input(), wrong.name)
  expect(screen.getByText(/Žiadna zostávajúca/)).toBeTruthy()
  await user.clear(input())

  view.unmount()
  render(<App />)
  expect(loadDaily(utcDay(NOON))).toEqual([wrong.slug])
  expect(screen.getByRole('region', { name: 'Tvoje tipy' })).toBeTruthy()

  await user.type(input(), `${answer.name}{Enter}`)
  expect(loadStats()).toMatchObject({ solved: 1, streak: 1, totalGuesses: 2 })
  await wait(3000)
  expect(screen.getByRole('heading', { name: answer.name })).toBeTruthy()
  expect(screen.getByText('uhádnuté na 2. pokus')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Zdieľať výsledok' }))
  const text = await navigator.clipboard.readText()
  expect(text).toContain('🟩🟩🟩🟩🟩🟩')
  expect(text).not.toContain(answer.name)

  cleanup()
  render(<App />)
  expect(screen.getByText('uhádnuté na 2. pokus')).toBeTruthy()
  expect(loadStats().solved).toBe(1)
})

test('arrow keys select an option and Escape closes the list', async () => {
  const user = setup()
  render(<App />)
  await user.click(input())
  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}')
  expect(screen.getByRole('option', { selected: true }).textContent).toContain('Bishop')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('listbox')).toBeNull()
})

test('practice win does not change the stats or the daily game', async () => {
  const user = setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Tréning' }))
  const target = getClass(loadPractice()!.answer)
  await user.type(input(), `${target.name}{Enter}`)
  await wait(3000)
  expect(screen.getByText('uhádnuté na 1. pokus')).toBeTruthy()
  expect(loadStats().solved).toBe(0)
  expect(loadDaily(utcDay(NOON))).toEqual([])
  await user.click(screen.getByRole('button', { name: 'Hrať ďalšiu classu' }))
  expect(loadPractice()!.answer).not.toBe(target.slug)
  expect(input()).toBeTruthy()
})

test('a new UTC day starts a new game while the page is open', async () => {
  vi.setSystemTime(Date.UTC(2027, 0, 10, 23, 59, 55))
  const user = setup()
  render(<App />)
  await user.type(input(), `${wrong.name}{Enter}`)
  await wait(8000)
  expect(screen.queryByRole('region', { name: 'Tvoje tipy' })).toBeNull()
})
