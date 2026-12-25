import { expect, test } from 'vitest'
import { dailySlug, DAY_MS, msUntilNextDay, puzzleNumber, randomSlug, utcDay } from '../src/game/daily'

const first = utcDay(Date.UTC(2026, 11, 25))

test('the day changes at UTC midnight', () => {
  const midnight = Date.UTC(2027, 0, 1)
  expect(utcDay(midnight)).toBe(utcDay(midnight - 1) + 1)
  expect(utcDay(midnight + DAY_MS - 1)).toBe(utcDay(midnight))
  expect(utcDay(Date.parse('2027-01-01T01:30:00+02:00'))).toBe(utcDay(midnight) - 1)
  expect(msUntilNextDay(midnight - 1000)).toBe(1000)
  expect(msUntilNextDay(midnight)).toBe(DAY_MS)
})

test('puzzle numbers start at 1', () => expect(puzzleNumber(first)).toBe(1))

test('the answers are stable between releases', () => {
  expect(Array.from({ length: 5 }, (_, i) => dailySlug(first + i))).toMatchInlineSnapshot(`
    [
      "elven-elder",
      "sorcerer",
      "warlord",
      "dark-avenger",
      "spellsinger",
    ]
  `)
})

test('each cycle of 31 days contains every class one time', () => {
  for (let cycle = -2; cycle < 300; cycle++) {
    const slugs = Array.from({ length: 31 }, (_, i) => dailySlug(first + cycle * 31 + i))
    expect(new Set(slugs).size).toBe(31)
  }
})

test('a class never repeats on consecutive days', () => {
  for (let day = first - 62; day < first + 31 * 300; day++) expect(dailySlug(day)).not.toBe(dailySlug(day + 1))
})

test('cycles have different orders', () => {
  const order = (cycle: number) => Array.from({ length: 31 }, (_, i) => dailySlug(first + cycle * 31 + i)).join()
  expect(new Set(Array.from({ length: 50 }, (_, i) => order(i))).size).toBe(50)
})

test('practice does not repeat the previous class', () => {
  for (let i = 0; i < 200; i++) expect(randomSlug('tyrant')).not.toBe('tyrant')
})
