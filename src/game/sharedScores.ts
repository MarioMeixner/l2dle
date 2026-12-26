import type { Score, ScoreMode } from './scores'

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

export type SharedScore = Pick<Score, 'name' | 'best' | 'wins'>

/** The scores of today from all players, in the same order as `loadScores`. */
export async function fetchSharedScores(mode: ScoreMode): Promise<SharedScore[]> {
  const response = await request(
    `daily_scores?select=name,best,wins&mode=eq.${mode}&order=best.asc,wins.desc,at.asc&limit=${MAX_ROWS}`,
  )
  if (!response.ok) throw new Error(`Scores: HTTP ${response.status}`)
  return (await response.json()) as SharedScore[]
}

/** The server sets the time. It keeps one win for each player, mode and hour, so a repeated request is safe. */
export async function sendSharedScore(mode: ScoreMode, name: string, guesses: number): Promise<void> {
  const response = await request('wins', { method: 'POST', body: JSON.stringify({ mode, name, guesses }) })
  if (!response.ok && response.status !== CONFLICT) throw new Error(`Scores: HTTP ${response.status}`)
}
