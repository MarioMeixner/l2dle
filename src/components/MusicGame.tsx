import { useEffect, useRef, useState } from 'react'
import { findTown, TOWNS } from '../data/towns'
import { loadMusic, randomTrack, saveMusic, TRACKS, type MusicState, type Tracks } from '../game/music'
import { utcHour } from '../game/puzzle'
import { NextPuzzle } from './NextPuzzle'
import { VictoryCard } from './VictoryCard'

function Player({ src, autoPlay }: { src: string; autoPlay: boolean }) {
  const audioRef = useRef<HTMLAudioElement>(null)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)
  const [volume, setVolume] = useState(0.5)

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume
  }, [volume])

  function toggle() {
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      // A pause during the load also rejects. Only onError reports a real problem.
      audio.play().catch(() => {})
    } else audio.pause()
  }

  return (
    <div className="well mx-auto flex w-full max-w-md flex-col items-center gap-3 p-4">
      <audio
        ref={audioRef}
        src={src}
        loop
        autoPlay={autoPlay}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => {
          setPlaying(false)
          setFailed(true)
        }}
      />
      <button type="button" className="button" onClick={toggle} disabled={failed}>
        {playing ? 'Pozastaviť hudbu' : 'Prehrať hudbu'}
      </button>
      <label className="flex items-center gap-3 text-sm text-label">
        Hlasitosť
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          className="accent-gold"
        />
      </label>
      {failed && (
        <p role="alert" className="text-center text-sm">
          Prehliadač nedokáže prehrať tento súbor. Skús inú hudbu.
        </p>
      )}
    </div>
  )
}

/** The towns have no pictures, so the victory card shows a note. */
const NoteIcon = () => (
  <svg viewBox="0 0 64 64" className="slot block h-full w-full" aria-hidden="true">
    <rect width="64" height="64" fill="#1d2f5c" />
    <path d="M24 16 48 11v30a7 6 0 1 1-4-5.4V21l-16 3.4V46a7 6 0 1 1-4-5.4z" fill="#fff" />
  </svg>
)

interface RoundProps {
  src: string
  game: MusicState
  autoPlay: boolean
  onGuess: (slug: string) => void
  onNext: () => void
}

function Round({ src, game, autoPlay, onGuess, onNext }: RoundProps) {
  const { answer, guesses } = game
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [last, setLast] = useState<string | null>(null)
  const solved = guesses.includes(answer)
  const lastTown = TOWNS.find((town) => town.slug === last)

  // The town buttons are disabled after a win, so move the focus to the result.
  useEffect(() => {
    if (solved && last) headingRef.current?.focus()
  }, [solved, last])

  return (
    <div className="flex flex-col gap-5">
      <Player src={src} autoPlay={autoPlay} />
      {solved && (
        <VictoryCard
          icon={<NoteIcon />}
          title={findTown(answer)?.name ?? answer}
          guesses={guesses.length}
          headingRef={headingRef}
        >
          <NextPuzzle hour={game.hour} label="Hrať ďalšiu hudbu" onNext={onNext} />
        </VictoryCard>
      )}
      <p role="status" className="min-h-6 text-center">
        {lastTown && !solved && `${lastTown.name}: nesprávne mesto. Skús to znova.`}
      </p>
      <ul aria-label="Mestá" className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {TOWNS.map(({ slug, name }) => {
          const guessed = guesses.includes(slug)
          const correct = solved && slug === answer
          const result = correct ? 'exact' : guessed ? 'wrong' : undefined
          return (
            <li key={slug}>
              <button
                type="button"
                disabled={solved || guessed}
                data-result={result}
                onClick={() => {
                  setLast(slug)
                  onGuess(slug)
                }}
                className={`h-full min-h-12 w-full px-2 py-1.5 disabled:cursor-default ${
                  result ? 'tile text-white' : 'button min-w-0 disabled:opacity-50'
                }`}
              >
                {name}
                {result && (
                  <>
                    <span aria-hidden="true"> {correct ? '✓' : '✕'}</span>
                    <span className="sr-only">{correct ? ' (správne)' : ' (nesprávne)'}</span>
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

const newGame = (tracks: Tracks, previous?: string): MusicState | null => {
  const answer = randomTrack(tracks, previous)
  return answer === null ? null : { answer, guesses: [] }
}

interface Props {
  tracks?: Tracks
  onWin?: (guesses: number) => void
}

export function MusicGame({ tracks = TRACKS, onWin }: Props) {
  const [round, setRound] = useState(0)
  const [game, setGame] = useState(() => {
    const saved = loadMusic()
    // A saved track can be missing if its file was removed.
    return saved && Object.hasOwn(tracks, saved.answer) ? saved : newGame(tracks)
  })
  useEffect(() => {
    if (game) saveMusic(game)
  }, [game])

  const src = game && tracks[game.answer]
  if (!game || !src) {
    return (
      <p className="well mx-auto max-w-md p-4 text-center">
        Hudba ešte nie je pridaná. Vlož súbory do priečinka <code>src/assets/music</code>. Názvy súborov sú v README.
      </p>
    )
  }

  return (
    <Round
      key={round}
      src={src}
      game={game}
      // The browser permits sound only after a click, so the first round waits for the button.
      autoPlay={round > 0}
      onGuess={(slug) => {
        const guesses = [...game.guesses, slug]
        setGame({ ...game, guesses, hour: utcHour() })
        if (slug === game.answer) onWin?.(guesses.length)
      }}
      onNext={() => {
        setGame(newGame(tracks, game.answer))
        setRound(round + 1)
      }}
    />
  )
}
