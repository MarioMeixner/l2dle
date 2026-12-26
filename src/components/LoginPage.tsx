import { useState, type CSSProperties, type FormEvent } from 'react'
import { cleanUsername, MAX_USERNAME } from '../game/storage'

export const SCREEN = { '--login-screen': `url("${import.meta.env.BASE_URL}images/login-screen.jpeg")` } as CSSProperties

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
