import { useEffect, useRef, useState } from 'react'
import { TRACKS } from '../game/music'
import { read, write } from '../game/storage'

/** All players of this browser share this setting, because the login page has no player. */
const SETTING_KEY = 'l2dle:menu-music'
const VOLUME = 0.3

async function play(audio: HTMLAudioElement) {
  try {
    await audio.play()
  } catch {
    // The browser blocks sound before the first click or key. The next one tries again.
  }
}

/** The music of Dion on the login page and in the server list. */
export function MenuMusic() {
  const audioRef = useRef<HTMLAudioElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [enabled, setEnabled] = useState(() => read(SETTING_KEY)?.off !== true)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !enabled) return
    audio.volume = VOLUME
    void play(audio)

    function onGesture(event: Event) {
      // The button has its own click handler.
      if (buttonRef.current?.contains(event.target as Node)) return
      if (audio?.paused) void play(audio)
    }
    document.addEventListener('pointerup', onGesture)
    document.addEventListener('keydown', onGesture)
    return () => {
      document.removeEventListener('pointerup', onGesture)
      document.removeEventListener('keydown', onGesture)
      audio.pause()
    }
  }, [enabled])

  function toggle() {
    const on = !playing
    write(SETTING_KEY, { off: !on })
    setEnabled(on)
    // If the browser blocked the first start, `enabled` does not change, so start the music here.
    if (on && audioRef.current) void play(audioRef.current)
  }

  if (!TRACKS.dion) return null
  return (
    <>
      <audio
        ref={audioRef}
        src={TRACKS.dion}
        loop
        preload={enabled ? 'auto' : 'none'}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button ref={buttonRef} type="button" onClick={toggle} className="server-button menu-music">
        {playing ? 'Vypnúť hudbu' : 'Zapnúť hudbu'}
      </button>
    </>
  )
}
