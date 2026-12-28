import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { findTown, TOWNS } from '../data/towns'
import { musicSource, TRACKS, type Tracks } from '../game/music'
import { puzzleNumber, puzzleRound } from '../game/puzzle'
import { newGame, type MainGame } from '../game/storage'
import { useGame } from '../game/useGame'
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
  game: MainGame
  autoPlay: boolean
  onGuess: (slug: string) => void
  onNext: () => void
  children?: ReactNode
}

function Round({ src, game, autoPlay, onGuess, onNext, children }: RoundProps) {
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
          <NextPuzzle day={game.day} label="Hrať ďalšiu hudbu" onNext={onNext} />
          {children}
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

interface Props {
  tracks?: Tracks
  onWin?: (guesses: number) => void
  /** Content at the end of the victory card. */
  children?: ReactNode
}

export function MusicGame({ tracks = TRACKS, onWin, children }: Props) {
  const source = useMemo(() => musicSource(tracks), [tracks])
  const [game, setGame] = useGame(source, (guess, answer) => guess === answer)
  const [startedPuzzle, setStartedPuzzle] = useState<number | null>(null)

  const src = tracks[game.answer]
  if (!src) {
    return (
      <p className="well mx-auto max-w-md p-4 text-center">
        Hudba ešte nie je pridaná. Vlož súbory do priečinka <code>src/assets/music</code>. Názvy súborov sú v README.
      </p>
    )
  }

  return (
    <Round
      key={game.puzzle}
      src={src}
      game={game}
      // The browser permits sound only after a click, so only the button for the next puzzle starts the music.
      autoPlay={startedPuzzle === game.puzzle}
      onGuess={(slug) => {
        // The day changed immediately before this guess, so the guess is too late.
        if (game.puzzle !== puzzleNumber()) return setGame(newGame(source))
        const guesses = [...game.guesses, slug]
        setGame({ ...game, guesses, day: puzzleRound() })
        if (slug === game.answer) onWin?.(guesses.length)
      }}
      onNext={() => {
        const next = newGame(source)
        setGame(next)
        setStartedPuzzle(next.puzzle)
      }}
    >
      {children}
    </Round>
  )
}
