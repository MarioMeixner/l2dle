import { beforeEach, expect, test } from 'vitest'
import { CLASS_GAME, ITEM_GAME } from '../src/catalogs'
import { loadMusic, saveMusic } from '../src/game/music'
import { EMPTY_STATS } from '../src/game/stats'
import { loadGame, loadPractice, loadStats, loadUsername, saveGame, savePractice, saveStats, saveUsername } from '../src/game/storage'

beforeEach(() => {
  localStorage.clear()
  saveUsername(null)
})

const stats = { solved: 3, totalGuesses: 9, streak: 2, bestStreak: 2, lastSolvedDay: 20813 }

function saveAll() {
  saveGame(CLASS_GAME, { puzzle: 4, answer: 'gladiator', guesses: ['tyrant'] })
  saveGame(ITEM_GAME, { puzzle: 7, answer: 'draconic-bow', guesses: [] })
  savePractice(CLASS_GAME, { answer: 'tyrant', guesses: [] })
  saveStats(CLASS_GAME, stats)
  saveMusic({ answer: 'giran', guesses: ['dion'] })
}

function expectAll() {
  expect(loadGame(CLASS_GAME)).toEqual({ puzzle: 4, answer: 'gladiator', guesses: ['tyrant'] })
  expect(loadGame(ITEM_GAME).puzzle).toBe(7)
  expect(loadPractice(CLASS_GAME)?.answer).toBe('tyrant')
  expect(loadStats(CLASS_GAME)).toEqual(stats)
  expect(loadMusic()).toEqual({ answer: 'giran', guesses: ['dion'] })
}

function expectNothing() {
  expect(loadGame(CLASS_GAME)).toMatchObject({ puzzle: 1, guesses: [] })
  expect(loadGame(ITEM_GAME).puzzle).toBe(1)
  expect(loadPractice(CLASS_GAME)).toBeNull()
  expect(loadStats(CLASS_GAME)).toEqual(EMPTY_STATS)
  expect(loadMusic()).toBeNull()
}

test('only the first player gets the shared progress', () => {
  saveAll()
  saveUsername('Prvy')
  expectAll()
  saveUsername('Druhy')
  expectNothing()
  saveUsername('PRVY')
  expectAll()
})

test('a player who is already logged in gets the shared progress at the next start', () => {
  saveAll()
  localStorage.setItem('l2dle:user', '{"name":"Prvy"}')
  expect(loadUsername()).toBe('Prvy')
  expectAll()
})

test('the first player also gets the old daily progress', () => {
  localStorage.setItem('l2dle:daily', '{"day":20813,"guesses":["tyrant"]}')
  saveUsername('Prvy')
  expect(loadGame(CLASS_GAME)).toMatchObject({ puzzle: 2, guesses: [] })
  saveUsername('Druhy')
  expect(loadGame(CLASS_GAME).puzzle).toBe(1)
})

test('a login in a different tab does not change the player of this tab', () => {
  saveUsername('Prvy')
  localStorage.setItem('l2dle:user', '{"name":"Druhy"}')
  saveGame(CLASS_GAME, { puzzle: 5, answer: 'gladiator', guesses: [] })
  saveUsername('Druhy')
  expect(loadGame(CLASS_GAME).puzzle).toBe(1)
  saveUsername('Prvy')
  expect(loadGame(CLASS_GAME).puzzle).toBe(5)
})
