import { beforeEach, expect, test } from 'vitest'
import { currentStreak, EMPTY_STATS, recordWin } from '../src/game/stats'
import { loadDaily, loadPractice, loadStats, saveDaily, saveStats } from '../src/game/storage'

beforeEach(() => localStorage.clear())

test('consecutive days increase the streak', () => {
  const stats = [10, 11, 12].reduce((s, day) => recordWin(s, day, 4), EMPTY_STATS)
  expect(stats).toEqual({ solved: 3, totalGuesses: 12, streak: 3, bestStreak: 3, lastSolvedDay: 12 })
})

test('a missed day resets the streak and keeps the best streak', () => {
  const stats = [10, 11, 13].reduce((s, day) => recordWin(s, day, 1), EMPTY_STATS)
  expect(stats).toMatchObject({ solved: 3, streak: 1, bestStreak: 2 })
})

test('a second win on the same day changes nothing', () => {
  const stats = recordWin(EMPTY_STATS, 10, 3)
  expect(recordWin(stats, 10, 3)).toBe(stats)
  expect(recordWin(stats, 9, 3)).toBe(stats)
})

test('the shown streak ends after a full missed day', () => {
  const stats = recordWin(EMPTY_STATS, 10, 3)
  expect([10, 11, 12].map((day) => currentStreak(stats, day))).toEqual([1, 1, 0])
  expect(currentStreak(EMPTY_STATS, 0)).toBe(0)
})

test('daily guesses load only on the same day', () => {
  saveDaily(10, ['tyrant'])
  expect(loadDaily(10)).toEqual(['tyrant'])
  expect(loadDaily(11)).toEqual([])
})

test('stats survive a reload', () => {
  const stats = recordWin(EMPTY_STATS, 10, 3)
  saveStats(stats)
  expect(loadStats()).toEqual(stats)
})

test('damaged storage does not break the game', () => {
  localStorage.setItem('l2dle:daily', '{"day":10,"guesses":["tyrant","tyrant","nope",5]}')
  localStorage.setItem('l2dle:practice', '{"answer":"nope"}')
  localStorage.setItem('l2dle:stats', '{oops')
  expect(loadDaily(10)).toEqual(['tyrant'])
  expect(loadPractice()).toBeNull()
  expect(loadStats()).toEqual(EMPTY_STATS)
})
