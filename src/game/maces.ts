import { weaponLevel } from './enchant'
import { isSamePlayer } from './scores'
import { fetchSharedMaces, hasSharedScores, sendSharedMace } from './sharedScores'
import { loadLocalMaces, loadUsedScrolls, saveUsedScrolls } from './storage'

/** The number of scrolls that a player used. */
export interface Mace {
  name: string
  used: number
}

export interface RankedMace {
  name: string
  level: number
}

const MAX_ROWS = 50

/** The highest level is first. The player of this page is always in the list, with the newest level. */
export function rankMaces(maces: readonly Mace[], name: string, used: number): RankedMace[] {
  return [...maces.filter((mace) => !isSamePlayer(mace.name, name)), { name, used }]
    .map((mace) => ({ name: mace.name, level: weaponLevel(mace.name, mace.used) }))
    .sort((a, b) => b.level - a.level || a.name.localeCompare(b.name))
    .slice(0, MAX_ROWS)
}

/** Reads the maces of all players. The browser and the server then both have the newest state of this player. */
export async function syncMaces(name: string): Promise<Mace[]> {
  if (!hasSharedScores()) return loadLocalMaces()
  const maces = await fetchSharedMaces()
  const shared = maces.find((mace) => isSamePlayer(mace.name, name))?.used ?? 0
  const local = loadUsedScrolls()
  if (shared > local) saveUsedScrolls(shared)
  if (local > shared) await sendSharedMace(name, local)
  return maces
}

export async function sendMace(name: string, used: number): Promise<void> {
  if (hasSharedScores()) await sendSharedMace(name, used)
}
