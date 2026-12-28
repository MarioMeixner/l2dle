import { useEffect, useState } from 'react'
import { isSamePlayer, loadScores, type Score, type ScoreMode } from '../game/scores'
import { fetchSharedScores, hasSharedScores, sendSharedScore } from '../game/sharedScores'

interface Props {
  mode: ScoreMode
  username: string
  /** Number of guesses of the new win, or null before a win. Each win is a new object. */
  win: { guesses: number } | null
}

/** The players of today, the fewest guesses in the last win first. */
export function Scoreboard(props: Props) {
  return (
    <section aria-labelledby="scoreboard" className="window mx-auto mt-5 w-full max-w-md">
      <h2 id="scoreboard" className="window-title">
        Dnešné skóre
      </h2>
      {hasSharedScores() ? (
        <SharedScores {...props} />
      ) : (
        <ScoreTable scores={loadScores(props.mode)} username={props.username} />
      )}
    </section>
  )
}

function SharedScores({ mode, username, win }: Props) {
  const [scores, setScores] = useState<Score[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    async function load(send: boolean) {
      try {
        if (send && win) await sendSharedScore(mode, username, win.guesses)
        const loaded = await fetchSharedScores(mode)
        if (!active) return
        setScores(loaded)
        setFailed(false)
      } catch {
        if (active) setFailed(true)
      }
    }
    void load(true)
    // The other players also play, so read the scores again when the player comes back to the page.
    const onFocus = () => void load(false)
    window.addEventListener('focus', onFocus)
    return () => {
      active = false
      window.removeEventListener('focus', onFocus)
    }
  }, [mode, username, win, attempt])

  return (
    <>
      {scores && <ScoreTable scores={scores} username={username} />}
      {!scores && !failed && <p className="p-4 text-center">Načítavam skóre…</p>}
      {failed && (
        <div role="alert" className="flex flex-col items-center gap-3 p-4 text-center">
          <p>Spojenie so serverom skóre zlyhalo.</p>
          <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
            Skúsiť znova
          </button>
        </div>
      )}
    </>
  )
}

function ScoreTable({ scores, username }: { scores: readonly Score[]; username: string }) {
  if (scores.length === 0) return <p className="p-4 text-center">Dnes ešte nikto nevyhral. Buď prvý.</p>
  return (
    <table className="score-table">
      <thead>
        <tr>
          <th scope="col">Poradie</th>
          <th scope="col">Hráč</th>
          <th scope="col">Posledný počet pokusov</th>
          <th scope="col">Výhry</th>
        </tr>
      </thead>
      <tbody>
        {scores.map(({ name, last, wins }, index) => (
          <tr key={name.toLowerCase()} aria-current={isSamePlayer(name, username) || undefined}>
            <td>{index + 1}.</td>
            <td>{name}</td>
            <td>{last}</td>
            <td>{wins}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
