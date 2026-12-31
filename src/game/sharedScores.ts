import type { Win } from './enchant'
import type { Mace } from './maces'
import { DAY_MS, utcDay } from './puzzle'
import { addWin, sortScores, type Score, type ScoreMode } from './scores'

const MAX_WINS = 1000
const MAX_ROWS = 50
const CONFLICT = 409

const config = () => ({
  url: import.meta.env.VITE_SUPABASE_URL as string | undefined,
  key: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
})

/** Without the two variables, the game uses only the scores of this browser. */
export const hasSharedScores = (): boolean => Boolean(config().url && config().key)

function request(path: string, init: RequestInit = {}): Promise<Response> {
  const { url, key } = config()
  return fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: key!, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    signal: AbortSignal.timeout(10_000),
  })
}

interface WinRow {
  name: string
  guesses: number
  created_at: string
}

/** The scores of today from all players, in the same order as `loadScores`. */
export async function fetchSharedScores(mode: ScoreMode): Promise<Score[]> {
  const today = new Date(utcDay() * DAY_MS).toISOString()
  // The newest wins are first, so the limit can remove only old wins.
  const response = await request(
    `wins?select=name,guesses,created_at&mode=eq.${mode}&created_at=gte.${today}&order=created_at.desc&limit=${MAX_WINS}`,
  )
  if (!response.ok) throw new Error(`Scores: HTTP ${response.status}`)
  const wins = (await response.json()) as WinRow[]
  const scores = wins.reduceRight<Score[]>(
    (result, { name, guesses, created_at }) => addWin(result, mode, name, guesses, Date.parse(created_at)),
    [],
  )
  return sortScores(scores).slice(0, MAX_ROWS)
}

const isoDay = (day: number): string => new Date(day * DAY_MS).toISOString()

/** The wins of all players and modes from the first day until the start of the last day. */
export async function fetchSharedWins(firstDay: number, endDay: number): Promise<Win[]> {
  const wins: Win[] = []
  let lastId = 0
  for (;;) {
    const response = await request(
      `wins?select=id,mode,name,guesses,created_at&created_at=gte.${isoDay(firstDay)}&created_at=lt.${isoDay(endDay)}&id=gt.${lastId}&order=id.asc&limit=${MAX_WINS}`,
    )
    if (!response.ok) throw new Error(`Wins: HTTP ${response.status}`)
    const rows = (await response.json()) as (WinRow & { id: number; mode: ScoreMode })[]
    wins.push(...rows.map(({ mode, name, guesses, created_at }) => ({ mode, name, guesses, at: Date.parse(created_at) })))
    if (rows.length < MAX_WINS) return wins
    lastId = rows.at(-1)!.id
  }
}

/** The server sets the time. It keeps one win for each player, mode and day, so a repeated request is safe. */
export async function sendSharedScore(mode: ScoreMode, name: string, guesses: number): Promise<void> {
  const response = await request('wins', { method: 'POST', body: JSON.stringify({ mode, name, guesses }) })
  if (!response.ok && response.status !== CONFLICT) throw new Error(`Scores: HTTP ${response.status}`)
}

export async function fetchSharedMaces(): Promise<Mace[]> {
  const response = await request(`maces?select=name,used&order=used.desc&limit=${MAX_WINS}`)
  if (!response.ok) throw new Error(`Maces: HTTP ${response.status}`)
  return (await response.json()) as Mace[]
}

/** The server ignores a number that is not higher than its own, so a repeated request is safe. */
export async function sendSharedMace(name: string, used: number): Promise<void> {
  const response = await request('rpc/save_mace', {
    method: 'POST',
    body: JSON.stringify({ player_name: name, used_scrolls: used }),
  })
  if (!response.ok) throw new Error(`Maces: HTTP ${response.status}`)
}
