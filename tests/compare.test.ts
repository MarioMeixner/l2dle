import { describe, expect, test } from 'vitest'
import { CLASS_GAME } from '../src/catalogs'
import { getClass } from '../src/data/classes'
import { compareClasses, compareValue } from '../src/game/compare'
import { search } from '../src/game/search'
import { shareText } from '../src/game/share'

describe('compareValue', () => {
  test.each([
    ['Orc', 'Orc', 'exact'],
    ['Orc', 'Elf', 'wrong'],
    [['Sword', 'Blunt'], ['Blunt', 'Sword'], 'exact'],
    [['Sword'], ['Sword', 'Blunt'], 'partial'],
    [['Sword', 'Blunt'], ['Sword'], 'partial'],
    [['Blunt', 'Spear'], ['Sword', 'Blunt'], 'partial'],
    [['Bow'], ['Dagger'], 'wrong'],
    // Similar names are different values.
    [['Sword'], ['Two-handed Sword'], 'wrong'],
    ['Elf', 'Dark Elf', 'wrong'],
  ] as const)('%j against %j is %s', (guess, answer, result) => {
    expect(compareValue(guess, answer)).toBe(result)
  })
})

test('compareClasses gives one result for each attribute', () => {
  expect(compareClasses(getClass('gladiator'), getClass('destroyer'))).toEqual([
    'wrong', 'exact', 'partial', 'exact', 'exact', 'exact',
  ])
  expect(compareClasses(getClass('overlord'), getClass('warcryer'))).toEqual([
    'exact', 'exact', 'exact', 'exact', 'exact', 'wrong',
  ])
})

test('share text has the grid and no spoiler', () => {
  const text = shareText(CLASS_GAME, 7, ['gladiator', 'destroyer'], 'destroyer', 'https://example.test/')
  expect(text).toBe('L2dle #7: uhádnuté na 2. pokus\n🟥🟩🟧🟩🟩🟩\n🟩🟩🟩🟩🟩🟩\nhttps://example.test/')
})

test('search removes guessed classes and puts word starts first', () => {
  expect(search(CLASS_GAME.entries, '', [])).toHaveLength(31)
  expect(search(CLASS_GAME.entries, 'glad', ['gladiator'])).toEqual([])
  expect(search(CLASS_GAME.entries, 'hunter', []).map((c) => c.slug)).toEqual(['bounty-hunter', 'treasure-hunter'])
  expect(search(CLASS_GAME.entries, 's', [])[0]!.name).toBe('Elemental Summoner')
  expect(search(CLASS_GAME.entries, '  WAR', [])[0]!.name).toBe('Warcryer')
})
