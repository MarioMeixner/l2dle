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

interface Win {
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
  const wins = (await response.json()) as Win[]
  const scores = wins.reduceRight<Score[]>(
    (result, { name, guesses, created_at }) => addWin(result, mode, name, guesses, Date.parse(created_at)),
    [],
  )
  return sortScores(scores).slice(0, MAX_ROWS)
}

/** The server sets the time. It keeps one win for each player, mode and day, so a repeated request is safe. */
export async function sendSharedScore(mode: ScoreMode, name: string, guesses: number): Promise<void> {
  const response = await request('wins', { method: 'POST', body: JSON.stringify({ mode, name, guesses }) })
  if (!response.ok && response.status !== CONFLICT) throw new Error(`Scores: HTTP ${response.status}`)
}
