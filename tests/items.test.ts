import { expect, test } from 'vitest'
import { ITEM_GAME } from '../src/catalogs'
import { findItem, GRADES, ITEMS } from '../src/data/items'
import { isWin } from '../src/game/catalog'
import { compareItems } from '../src/game/compareItems'

const compare = (guess: string, answer: string) =>
  compareItems(findItem(guess)!, findItem(answer)!).map(({ result, hint }) => hint ?? result)

test('the items have unique names, valid stats and all grades in each category', () => {
  expect(ITEMS).toHaveLength(183)
  expect(new Set(ITEMS.map((item) => item.slug)).size).toBe(183)
  expect(ITEMS.filter((item) => !(item.stat > 0 && item.weight >= 0))).toEqual([])
  for (const category of ['Weapon', 'Armor', 'Jewelry']) {
    const grades = new Set(ITEMS.filter((item) => item.category === category).map((item) => item.grade))
    expect([...grades]).toEqual([...GRADES])
  }
})

test('each item has an icon file', () => {
  const files = import.meta.glob('../public/images/items/*.png')
  expect(ITEMS.filter((item) => !(`../public/images/items/${item.icon}.png` in files))).toEqual([])
})

test('the arrows show the direction of the answer', () => {
  // Draconic Bow: S grade, P. Atk 581. Composition Bow: No grade, P. Atk 64.
  expect(compare('composition-bow', 'draconic-bow')).toEqual(['exact', 'exact', 'exact', 'higher', 'higher', 'lower'])
  expect(compare('draconic-bow', 'composition-bow').slice(3)).toEqual(['lower', 'lower', 'higher'])
})

test('different stats have no arrow', () => {
  expect(compare('tateossian-ring', 'draconic-bow')[4]).toBe('wrong')
})

test('an item with the same attributes also wins', () => {
  expect(isWin(ITEM_GAME, 'square-shield', 'plate-shield')).toBe(true)
  expect(isWin(ITEM_GAME, 'square-shield', 'draconic-bow')).toBe(false)
})
