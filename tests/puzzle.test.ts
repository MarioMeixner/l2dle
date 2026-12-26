import { expect, test } from 'vitest'
import { CLASS_GAME, ITEM_GAME } from '../src/catalogs'
import { randomSlug, utcDay } from '../src/game/puzzle'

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
