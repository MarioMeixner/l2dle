import { expect, test } from 'vitest'
import { characterKey, LOGO_POSITIONS } from '../src/config/victoryCard'
import { CLASSES } from '../src/data/classes'
import { ATTRIBUTES } from '../src/game/compare'

test('there are 31 classes with unique slugs', () => {
  expect(CLASSES).toHaveLength(31)
  expect(new Set(CLASSES.map((c) => c.slug)).size).toBe(31)
})

test('no two classes have the same attribute combination', () => {
  const groups = new Map<string, string[]>()
  for (const c of CLASSES) {
    const key = JSON.stringify(ATTRIBUTES.map(({ key }) => [c[key]].flat().sort()))
    groups.set(key, [...(groups.get(key) ?? []), c.name])
  }
  expect([...groups.values()].filter((names) => names.length > 1)).toEqual([])
})

test('only classes with the Buffer role have a buff scope', () => {
  for (const c of CLASSES) expect([c.name, c.buffScope !== 'None']).toEqual([c.name, c.role.includes('Buffer')])
})

test('the classes use exactly the 9 configured character images', () => {
  expect([...new Set(CLASSES.map(characterKey))].sort()).toEqual(Object.keys(LOGO_POSITIONS).sort())
})
