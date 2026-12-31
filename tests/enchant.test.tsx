import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'
import { findPrizes, START_SCROLLS, weaponGlow, weaponLevel, weaponStats, type Win } from '../src/game/enchant'
import { ENCHANT_MS } from '../src/components/EnchantWindow'
import { loadPrizes } from '../src/game/prizes'
import { DAY_MS } from '../src/game/puzzle'
import { recordScore } from '../src/game/scores'
import { loadUsedScrolls, saveUsername } from '../src/game/storage'

const DAY = Date.UTC(2027, 0, 5) / DAY_MS
const at = (day: number, minute = 0) => day * DAY_MS + minute * 60_000
const win = (name: string, guesses: number, day = DAY, minute = 0, mode: Win['mode'] = 'classes'): Win => ({
  mode, name, guesses, at: at(day, minute),
})

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ now: at(DAY + 1), toFake: ['Date'] })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('only the first player of a finished day gets a prize', () => {
  const wins = [win('B', 2, DAY, 9), win('a', 2, DAY, 3), win('C', 3), win('B', 1, DAY, 0, 'items'), win('A', 1, DAY + 1)]
  expect(findPrizes(wins, 'A', DAY + 1)).toEqual([{ mode: 'classes', day: DAY }])
  expect(findPrizes(wins, 'B', DAY + 1)).toEqual([{ mode: 'items', day: DAY }])
  expect(findPrizes(wins, 'C', DAY + 1)).toEqual([])
  expect(findPrizes([win('A', 1, DAY - 30), win('A', 1, DAY - 20)], 'A', DAY)).toHaveLength(2)
})

test('an enchant is safe up to +3, and then succeeds at the rate or falls to +0', () => {
  let tries = 0
  let successes = 0
  for (let player = 0; player < 1000; player++) {
    expect(weaponLevel(`p${player}`, 3)).toBe(3)
    const next = weaponLevel(`p${player}`, 4)
    expect([0, 4]).toContain(next)
    tries++
    if (next === 4) successes++
  }
  expect(Math.abs(successes / tries - 0.75)).toBeLessThan(0.05)
})

test('stats and glow change with the level', () => {
  expect(weaponStats(0)).toEqual({ pAtk: 225, mAtk: 175 })
  expect(weaponStats(4)).toEqual({ pAtk: 250, mAtk: 195 })
  expect([3, 4, 7, 15, 16].map((level) => weaponGlow(level)?.color)).toEqual([undefined, 'blue', 'blue', 'blue', 'red'])
})

test('the player uses a scroll, and the result stays after a reload', async () => {
  saveUsername('mdfk')
  for (const mode of ['classes', 'items', 'music', 'skills'] as const) recordScore(mode, 'mdfk', 1, at(DAY))
  const earned = START_SCROLLS + 4
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Enchant' }))
  await user.click(await screen.findByRole('button', { name: new RegExp(`Blessed Scroll.*počet ${earned}$`) }))
  const start = () => screen.getByRole('button', { name: 'Start' }) as HTMLButtonElement
  expect(start().disabled).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Arcana Mace' }))
  await user.click(start())
  // The scroll stays if the window closes before the end.
  await user.click(screen.getByRole('button', { name: 'Close' }))
  expect(loadUsedScrolls()).toBe(0)

  await user.click(screen.getByRole('button', { name: /Blessed Scroll/ }))
  await user.click(screen.getByRole('button', { name: 'Vložiť zbraň' }))
  await user.click(start())
  const text = 'Your Arcana Mace has been successfully enchanted.'
  await waitFor(() => expect(screen.getAllByText(text)).toHaveLength(2), { timeout: ENCHANT_MS + 1000 })
  expect(loadUsedScrolls()).toBe(1)

  cleanup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: 'Enchant' }))
  expect(screen.getByRole('heading', { name: '+1 Arcana Mace' })).toBeTruthy()
})

test('a new player has the scrolls from the start', async () => {
  saveUsername('novy')
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: 'Enchant' }))
  expect(await screen.findByRole('button', { name: /Blessed Scroll.*počet 3$/ })).toBeTruthy()
})

test('reads the shared wins of each finished day only one time', async () => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://scores.test')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'public-key')
  const row = (id: number, name: string) => ({ id, mode: 'music', name, guesses: 1, created_at: new Date(at(DAY, id)).toISOString() })
  const page = Array.from({ length: 1000 }, (_, i) => row(i + 1, i ? `p${i}` : 'mdfk'))
  const server = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(page)).mockResolvedValueOnce(Response.json([row(1001, 'z')]))
  vi.stubGlobal('fetch', server)
  saveUsername('mdfk')
  const prizes = await loadPrizes('mdfk')
  expect(prizes).toEqual([{ mode: 'music', day: DAY }])
  expect(String(server.mock.calls[1]![0])).toContain('id=gt.1000')
  expect(await loadPrizes('mdfk')).toEqual(prizes)
  expect(server).toHaveBeenCalledTimes(2)
})
