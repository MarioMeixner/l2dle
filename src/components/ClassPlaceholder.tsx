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
