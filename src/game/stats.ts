export interface Stats {
  solved: number
  totalGuesses: number
  streak: number
  bestStreak: number
  lastSolvedDay: number | null
}

export const EMPTY_STATS: Stats = {
  solved: 0,
  totalGuesses: 0,
  streak: 0,
  bestStreak: 0,
  lastSolvedDay: null,
}

/** Adds a daily win. A second call for the same day (or an earlier day) changes nothing. */
export function recordWin(stats: Stats, day: number, guesses: number): Stats {
  if (stats.lastSolvedDay !== null && day <= stats.lastSolvedDay) return stats
  const streak = stats.lastSolvedDay === day - 1 ? stats.streak + 1 : 1
  return {
    solved: stats.solved + 1,
    totalGuesses: stats.totalGuesses + guesses,
    streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    lastSolvedDay: day,
  }
}

/** The streak stays alive until a full UTC day passes without a win. */
export const currentStreak = (stats: Stats, today: number): number =>
  stats.lastSolvedDay !== null && stats.lastSolvedDay >= today - 1 ? stats.streak : 0
