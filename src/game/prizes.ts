import { FIRST_PRIZE_DAY, findPrizes, type Prize } from './enchant'
import { utcDay } from './puzzle'
import { loadWins } from './scores'
import { fetchSharedWins, hasSharedScores } from './sharedScores'
import { loadPrizeCache, savePrizeCache } from './storage'

/** All prizes of the player. The days that are over do not change, so each day is read only one time. */
export async function loadPrizes(name: string): Promise<Prize[]> {
  const today = utcDay()
  if (!hasSharedScores()) return findPrizes(loadWins(), name, today)
  const cache = loadPrizeCache()
  const from = Math.max(cache?.nextDay ?? 0, FIRST_PRIZE_DAY)
  const old = cache?.prizes ?? []
  if (from >= today) return old
  const prizes = [...old, ...findPrizes(await fetchSharedWins(from, today), name, today)]
  savePrizeCache({ nextDay: today, prizes })
  return prizes
}
