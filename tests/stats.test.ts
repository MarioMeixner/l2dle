import { beforeEach, expect, test } from 'vitest'
import { CLASS_GAME, ITEM_GAME } from '../src/catalogs'
import { puzzleNumber } from '../src/game/puzzle'
import { currentStreak, EMPTY_STATS, recordWin } from '../src/game/stats'
import { loadGame, loadPractice, loadStats, saveGame, saveStats } from '../src/game/storage'

beforeEach(() => localStorage.clear())

test('consecutive days increase the streak', () => {
  const stats = [10, 11, 12].reduce((s, day) => recordWin(s, day, 4), EMPTY_STATS)
  expect(stats).toEqual({ solved: 3, totalGuesses: 12, streak: 3, bestStreak: 3, lastSolvedDay: 12 })
})

test('a missed day resets the streak and keeps the best streak', () => {
  const stats = [10, 11, 13].reduce((s, day) => recordWin(s, day, 1), EMPTY_STATS)
  expect(stats).toMatchObject({ solved: 3, streak: 1, bestStreak: 2 })
})

test('more wins on one day count, but the streak stays the same', () => {
  const stats = [10, 10, 10, 11].reduce((s, day) => recordWin(s, day, 2), EMPTY_STATS)
  expect(stats).toEqual({ solved: 4, totalGuesses: 8, streak: 2, bestStreak: 2, lastSolvedDay: 11 })
})

test('the shown streak ends after a full missed day', () => {
  const stats = recordWin(EMPTY_STATS, 10, 3)
  expect([10, 11, 12].map((day) => currentStreak(stats, day))).toEqual([1, 1, 0])
  expect(currentStreak(EMPTY_STATS, 0)).toBe(0)
})

test('the game survives a reload', () => {
  expect(loadGame(CLASS_GAME)).toMatchObject({ puzzle: puzzleNumber(), guesses: [] })
  saveGame(CLASS_GAME, { puzzle: 5, answer: 'gladiator', guesses: ['tyrant'] })
  expect(loadGame(CLASS_GAME)).toEqual({ puzzle: 5, answer: 'gladiator', guesses: ['tyrant'] })
})

test('a saved game without an answer starts the puzzle of today', () => {
  localStorage.setItem('l2dle:game', '{"puzzle":3,"guesses":["tyrant"]}')
  const game = loadGame(CLASS_GAME)
  expect(game).toMatchObject({ puzzle: puzzleNumber(), guesses: [] })
  expect(CLASS_GAME.find(game.answer)).toBeTruthy()
})

test('a saved game from the version with hourly puzzles is not used', () => {
  localStorage.setItem('l2dle:game', '{"puzzle":35,"answer":"gladiator","guesses":["gladiator"],"hour":499000}')
  expect(loadGame(CLASS_GAME)).toMatchObject({ puzzle: puzzleNumber(), guesses: [] })
})

test('stats survive a reload', () => {
  const stats = recordWin(EMPTY_STATS, 10, 3)
  saveStats(CLASS_GAME, stats)
  expect(loadStats(CLASS_GAME)).toEqual(stats)
})

test('damaged storage does not break the game', () => {
  localStorage.setItem('l2dle:game', '{"puzzle":3,"answer":"gladiator","guesses":["tyrant","tyrant","nope",5]}')
  localStorage.setItem('l2dle:practice', '{"answer":"nope"}')
  localStorage.setItem('l2dle:stats', '{oops')
  expect(loadGame(CLASS_GAME)).toEqual({ puzzle: 3, answer: 'gladiator', guesses: ['tyrant'] })
  expect(loadPractice(CLASS_GAME)).toBeNull()
  expect(loadStats(CLASS_GAME)).toEqual(EMPTY_STATS)
})

test('classes and items have separate progress', () => {
  saveGame(ITEM_GAME, { puzzle: 4, answer: 'draconic-bow', guesses: ['draconic-bow', 'tyrant'] })
  expect(loadGame(ITEM_GAME)).toEqual({ puzzle: 4, answer: 'draconic-bow', guesses: ['draconic-bow'] })
  expect(loadGame(CLASS_GAME)).toMatchObject({ puzzle: puzzleNumber(), guesses: [] })
  localStorage.removeItem('l2dle:items:game')
  expect(loadGame(ITEM_GAME)).toMatchObject({ puzzle: puzzleNumber(), guesses: [] })
})
