import { useState, type CSSProperties, type FormEvent } from 'react'
import { cleanUsername, MAX_USERNAME } from '../game/storage'

/**
 * The URL must be absolute. The browser resolves a relative URL in a CSS variable from the
 * stylesheet, and in the production build the stylesheet is in `assets/`.
 */
const SCREEN_URL = new URL(`${import.meta.env.BASE_URL}images/login-screen.jpeg`, document.baseURI).href
export const SCREEN = { '--login-screen': `url("${SCREEN_URL}")` } as CSSProperties

/** The panel covers the ID and PWD panel that is part of the picture. */
export function LoginPage({ onLogin }: { onLogin: (username: string) => void }) {
  const [value, setValue] = useState('')
  const username = cleanUsername(value)

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (username) onLogin(username)
  }

  return (
    <main className="login" style={SCREEN}>
      <h1 className="sr-only">L2dle: prihlásenie</h1>
      <div className="login-stage">
        <form onSubmit={onSubmit} className="login-panel">
          <label className="flex items-center gap-2.5">
            ID
            <input
              type="text"
              name="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="go"
              autoFocus
              required
              maxLength={MAX_USERNAME}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              className="login-field"
            />
          </label>
          <button type="submit" disabled={!username} className="server-button">
            Log In
          </button>
        </form>
      </div>
    </main>
  )
}
