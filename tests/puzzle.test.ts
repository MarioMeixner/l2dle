import { expect, test } from 'vitest'
import { CLASS_GAME, ITEM_GAME } from '../src/catalogs'
import { puzzleSlug, randomSlug, utcDay } from '../src/game/puzzle'

test('the day changes at UTC midnight', () => {
  const midnight = Date.UTC(2027, 0, 1)
  expect(utcDay(midnight)).toBe(utcDay(midnight - 1) + 1)
  expect(utcDay(Date.parse('2027-01-01T01:30:00+02:00'))).toBe(utcDay(midnight) - 1)
})

test('the answers are stable between releases', () => {
  expect(Array.from({ length: 5 }, (_, i) => puzzleSlug(CLASS_GAME.slugs, 1 + i))).toMatchInlineSnapshot(`
    [
      "elven-elder",
      "sorcerer",
      "warlord",
      "dark-avenger",
      "spellsinger",
    ]
  `)
})

test('each cycle of 31 puzzles contains every class one time', () => {
  for (let cycle = 0; cycle < 300; cycle++) {
    const slugs = Array.from({ length: 31 }, (_, i) => puzzleSlug(CLASS_GAME.slugs, 1 + cycle * 31 + i))
    expect(new Set(slugs).size).toBe(31)
  }
})

test('a class never repeats in consecutive puzzles', () => {
  for (let n = 1; n < 31 * 300; n++) expect(puzzleSlug(CLASS_GAME.slugs, n)).not.toBe(puzzleSlug(CLASS_GAME.slugs, n + 1))
})

test('cycles have different orders', () => {
  const order = (cycle: number) => Array.from({ length: 31 }, (_, i) => puzzleSlug(CLASS_GAME.slugs, 1 + cycle * 31 + i)).join()
  expect(new Set(Array.from({ length: 50 }, (_, i) => order(i))).size).toBe(50)
})

test('practice does not repeat the previous class', () => {
  for (let i = 0; i < 200; i++) expect(randomSlug(CLASS_GAME.slugs, 'tyrant')).not.toBe('tyrant')
})

test('the item puzzles contain every item one time before a repeat', () => {
  const { length } = ITEM_GAME.slugs
  const cycle = Array.from({ length }, (_, i) => puzzleSlug(ITEM_GAME.slugs, 1 + i))
  expect(new Set(cycle).size).toBe(length)
  expect(puzzleSlug(ITEM_GAME.slugs, length + 1)).not.toBe(cycle.at(-1))
})
