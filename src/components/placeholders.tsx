import type { CharacterKey } from '../config/victoryCard'
import type { L2Class, Race } from '../data/classes'

const RACE_COLOR: Record<Race, string> = {
  Human: '#5f7fb8',
  Elf: '#4f9a92',
  'Dark Elf': '#7d64b0',
  Orc: '#6f8a45',
  Dwarf: '#b3743f',
}

export function ClassPlaceholder({ cls }: { cls: L2Class }) {
  const initials = cls.name.includes(' ')
    ? cls.name.split(' ').map((word) => word[0]).join('')
    : cls.name.slice(0, 2)
  return (
    <svg viewBox="0 0 64 64" className="block h-full w-full" aria-hidden="true">
      <path d="M32 3 57 13v20c0 14-10 23-25 28C17 56 7 47 7 33V13z" fill={RACE_COLOR[cls.race]} stroke="#efe5cc" strokeWidth="3" />
      <text x="32" y="40" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff" stroke="#1a2138" strokeWidth="4" paintOrder="stroke">
        {initials}
      </text>
    </svg>
  )
}

/** Head center, head radius and shoulder half-width, in a 300 x 400 image. */
const FIGURES: Record<CharacterKey, { race: Race; x: number; y: number; r: number; w: number }> = {
  'human-fighter': { race: 'Human', x: 150, y: 95, r: 30, w: 62 },
  'human-mystic': { race: 'Human', x: 138, y: 90, r: 27, w: 50 },
  'elf-fighter': { race: 'Elf', x: 162, y: 82, r: 25, w: 52 },
  'elf-mystic': { race: 'Elf', x: 145, y: 80, r: 25, w: 46 },
  'dark-elf-fighter': { race: 'Dark Elf', x: 140, y: 84, r: 26, w: 54 },
  'dark-elf-mystic': { race: 'Dark Elf', x: 158, y: 82, r: 25, w: 46 },
  'orc-fighter': { race: 'Orc', x: 150, y: 88, r: 34, w: 88 },
  'orc-mystic': { race: 'Orc', x: 160, y: 92, r: 32, w: 76 },
  'dwarf-fighter': { race: 'Dwarf', x: 148, y: 170, r: 34, w: 72 },
}

export function CharacterPlaceholder({ id }: { id: CharacterKey }) {
  const { race, x, y, r, w } = FIGURES[id]
  const color = RACE_COLOR[race]
  const top = y + r + 8
  const mystic = id.endsWith('mystic')
  const hand = x + w + 14
  const pointedEars = race !== 'Human' && race !== 'Dwarf'
  return (
    <svg viewBox="0 0 300 400" className="block h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sky-${id}`} x2="0" y2="1">
          <stop stopColor="#4a6199" />
          <stop offset="1" stopColor="#1d2540" />
        </linearGradient>
      </defs>
      <rect width="300" height="400" fill={`url(#sky-${id})`} />
      <circle cx={x} cy={y + 20} r="105" fill="#c8d4f2" opacity=".16" />
      {mystic ? (
        <g stroke="#d9c08a" strokeWidth="6" fill="none">
          <path d={`M${hand} ${y - 10}V400`} />
          <circle cx={hand} cy={y - 24} r="13" fill="#cfe4ff" />
        </g>
      ) : (
        <g fill="#cdd6ea">
          <path d={`M${hand - 6} ${top + 130}V${y - 18}l6-16 6 16v${top + 148 - y}z`} />
          <path d={`M${hand - 20} ${top + 128}h40v8h-40z`} fill="#d9c08a" />
        </g>
      )}
      {pointedEars && (
        <path d={`M${x - r + 4} ${y - 6}l-22-16 14 32zM${x + r - 4} ${y - 6}l22-16-14 32z`} fill={color} />
      )}
      <circle cx={x} cy={y} r={r} fill={color} />
      <path d={`M${x - 14} ${y + r - 8}h28v22h-28z`} fill={color} />
      <path
        d={
          mystic
            ? `M${x - 18} ${top}Q${x - w} ${top + 4} ${x - w} ${top + 40}L${x - w - 26} 400H${x + w + 26}L${x + w} ${top + 40}Q${x + w} ${top + 4} ${x + 18} ${top}z`
            : `M${x - 18} ${top}Q${x - w} ${top} ${x - w - 8} ${top + 34}L${x - w + 2} ${top + 130}H${x - w + 22}L${x - w + 14} 400H${x - 8}L${x} ${Math.min(top + 190, 385)}L${x + 8} 400H${x + w - 14}L${x + w - 22} ${top + 130}H${x + w - 2}L${x + w + 8} ${top + 34}Q${x + w} ${top} ${x + 18} ${top}z`
        }
        fill={color}
        stroke="#1d2540"
        strokeWidth="2"
      />
    </svg>
  )
}
