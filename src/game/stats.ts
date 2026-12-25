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

/** Adds a win. The streak counts days, so more wins on one day do not increase it. */
export function recordWin(stats: Stats, today: number, guesses: number): Stats {
  const last = stats.lastSolvedDay
  const streak = last === null || last < today - 1 ? 1 : last === today - 1 ? stats.streak + 1 : stats.streak
  return {
    solved: stats.solved + 1,
    totalGuesses: stats.totalGuesses + guesses,
    streak,
    bestStreak: Math.max(stats.bestStreak, streak),
    lastSolvedDay: Math.max(last ?? today, today),
  }
}

/** The streak stays alive until a full UTC day passes without a win. */
export const currentStreak = (stats: Stats, today: number): number =>
  stats.lastSolvedDay !== null && stats.lastSolvedDay >= today - 1 ? stats.streak : 0
