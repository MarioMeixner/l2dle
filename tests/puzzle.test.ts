import { expect, test } from 'vitest'
import { CLASS_GAME, ITEM_GAME } from '../src/catalogs'
import { hourlySlug, puzzleNumber, randomSlug, utcDay, utcHour } from '../src/game/puzzle'

test('the day changes at UTC midnight', () => {
  const midnight = Date.UTC(2027, 0, 1)
  expect(utcDay(midnight)).toBe(utcDay(midnight - 1) + 1)
  expect(utcDay(Date.parse('2027-01-01T01:30:00+02:00'))).toBe(utcDay(midnight) - 1)
})

test.each([CLASS_GAME, ITEM_GAME])('$storageKey: each answer is possible, but not two times in a row', ({ slugs }) => {
  const [previous, ...others] = slugs
  const answers = others.map((_, i) => randomSlug(slugs, previous, () => (i + 0.5) / others.length))
  expect(new Set(answers)).toEqual(new Set(others))
  expect(randomSlug(slugs, undefined, () => 0)).toBe(previous)
})

test.each([CLASS_GAME, ITEM_GAME])('$storageKey: each cycle has all answers, and no answer repeats immediately', ({ slugs, storageKey }) => {
  const start = Math.ceil(utcHour(Date.UTC(2027, 0, 1)) / slugs.length) * slugs.length
  const answers = Array.from({ length: slugs.length * 40 }, (_, i) => hourlySlug(slugs, storageKey, start + i))
  for (let i = 0; i < answers.length; i += slugs.length) {
    expect(new Set(answers.slice(i, i + slugs.length)).size).toBe(slugs.length)
  }
  expect(answers.filter((answer, i) => answer === answers[i - 1])).toEqual([])
  expect(answers.slice(0, slugs.length)).not.toEqual(answers.slice(slugs.length, slugs.length * 2))
})

test('the answer of an hour is fixed, so all browsers agree', () => {
  const hour = utcHour(Date.UTC(2027, 0, 10, 12))
  expect(puzzleNumber(hour)).toBe(373)
  expect([CLASS_GAME, ITEM_GAME].map((game) => hourlySlug(game.slugs, game.storageKey, hour))).toMatchInlineSnapshot(`
    [
      "abyss-walker",
      "ring-of-queen-ant",
    ]
  `)
})

test('a short list alternates, and an empty list has no answer', () => {
  expect([0, 1, 2].map((hour) => hourlySlug(['a', 'b'], 'x', hour))).toEqual(['a', 'b', 'a'])
  expect(hourlySlug(['a'], 'x', 5)).toBe('a')
  expect(hourlySlug([], 'x', 5)).toBe('')
})
