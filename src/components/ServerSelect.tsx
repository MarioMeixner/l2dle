import { useState, type FormEvent } from 'react'
import { MODES, type Mode } from '../game/modes'
import { SCREEN } from './LoginPage'

const HELP_LINKS = ['Server Concepts', 'Server Number', 'Server Status']

const randomPing = () => 20 + Math.floor(Math.random() * 80)

interface Props {
  initialMode: Mode
  onSelect: (mode: Mode) => void
  onEnchant: () => void
  onCancel: () => void
}

/** The game modes in the look of the server list. Quality and the help links are only decoration. */
export function ServerSelect({ initialMode, onSelect, onEnchant, onCancel }: Props) {
  const [selected, setSelected] = useState(initialMode)
  const [pings] = useState(() => MODES.map(randomPing))

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    onSelect(selected)
  }

  return (
    <main className="login server" style={SCREEN}>
      <h1 className="sr-only">L2dle: výber herného módu</h1>
      <div className="login-stage" />
      <button type="button" onClick={onEnchant} className="server-button menu-enchant">
        Enchant
      </button>
      <div className="server-scroll">
        <div className="server-windows">
          <form onSubmit={onSubmit} className="server-window server-list-window">
            <div className="server-list">
              <div aria-hidden="true" className="server-row server-head">
                <span>No.</span>
                <span>Name</span>
                <span>Traffic</span>
                <span>Ping</span>
                <span>Type</span>
              </div>
              <div role="radiogroup" aria-label="Herný mód" className="server-rows">
                {MODES.map(({ id, label }, index) => (
                  <label key={id} className="server-row" onDoubleClick={() => onSelect(id)}>
                    <input
                      type="radio"
                      name="mode"
                      value={id}
                      aria-label={label}
                      autoFocus={id === initialMode}
                      checked={selected === id}
                      onChange={() => setSelected(id)}
                      className="sr-only"
                    />
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <span>{label}</span>
                    <span className="server-light">Light</span>
                    <span>{pings[index]}</span>
                    <span />
                  </label>
                ))}
              </div>
              <ScrollArrows />
            </div>
            <div className="server-buttons">
              <button type="button" className="server-button">
                Quality
              </button>
              <button type="submit" className="server-button">
                OK
              </button>
              <button type="button" onClick={onCancel} className="server-button">
                Cancel
              </button>
            </div>
          </form>
          <section aria-labelledby="server-help" className="server-window server-help">
            <h2 id="server-help">Server Selection Help</h2>
            <ul>
              {HELP_LINKS.map((text) => (
                <li key={text}>
                  <button type="button">{text}</button>
                </li>
              ))}
            </ul>
            <ScrollArrows />
          </section>
        </div>
      </div>
    </main>
  )
}

function ScrollArrows() {
  return (
    <>
      {['up', 'down'].map((direction) => (
        <svg key={direction} aria-hidden="true" viewBox="0 0 14 14" className={`server-arrow server-arrow-${direction}`}>
          <path d="M7 2.5 11 7H8.5v4h-3V7H3z" fill="currentColor" />
        </svg>
      ))}
    </>
  )
}
