import { useId } from 'react'

/** A drawing of the weapon, upright, in the coordinates of `WeaponView` (300 × 560). */
export function ArcanaMace({ className, viewBox = '0 0 300 560' }: { className?: string; viewBox?: string }) {
  // Two drawings can be on the page, so each one has its own gradients.
  const id = useId()
  const gold = `url(#${id}gold)`
  const steel = `url(#${id}steel)`
  // The right half of the head: three rows of spikes that go up and out, as on the icon of the game.
  const half = (
    <>
      <path d="M160 222C178 214 192 200 206 176C202 206 186 230 158 238Z" fill={gold} />
      <path d="M160 198C184 192 206 172 224 136C220 174 200 206 160 216Z" fill={gold} />
      <path d="M182 188C196 184 212 178 230 176C216 188 198 196 178 200Z" fill={gold} />
      <path d="M162 168C182 158 198 134 206 92C212 132 200 172 162 192Z" fill={gold} />
      <path d="M186 154C198 144 212 134 228 128C218 146 202 160 184 168Z" fill={gold} />
      <path d="M160 142C172 126 180 100 182 58C194 100 188 140 162 164Z" fill={gold} />
      <path d="M165 158C178 142 185 120 185 92M168 184C188 172 200 152 205 124M168 208C190 198 206 182 216 160" fill="none" stroke="#fff3c4" strokeWidth="1.4" opacity="0.75" />
    </>
  )
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}gold`}>
          <stop offset="0" stopColor="#7a5320" />
          <stop offset="0.4" stopColor="#fdeab0" />
          <stop offset="0.6" stopColor="#cfa25a" />
          <stop offset="1" stopColor="#5a3b10" />
        </linearGradient>
        <linearGradient id={`${id}steel`}>
          <stop offset="0" stopColor="#5c6474" />
          <stop offset="0.45" stopColor="#f1f4fa" />
          <stop offset="1" stopColor="#717b8e" />
        </linearGradient>
        <radialGradient id={`${id}gem`} cx="0.4" cy="0.3">
          <stop offset="0" stopColor="#ffe2b0" />
          <stop offset="0.35" stopColor="#e0782a" />
          <stop offset="1" stopColor="#7a2600" />
        </radialGradient>
      </defs>
      <g stroke="#1c150a" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M144 190H156L154 500H146Z" fill={steel} />
        <path d="M144 380H156V480H144Z" fill="#4a1a16" />
        {[392, 408, 424, 440, 456].map((y) => (
          <path key={y} d={`M144 ${y + 8}L156 ${y}V${y + 4}L144 ${y + 12}Z`} fill={gold} strokeWidth="0.6" />
        ))}
        {[256, 300, 372, 480].map((y) => (
          <rect key={y} x="140" y={y} width="20" height="9" rx="3" fill={gold} />
        ))}
        <path d="M150 542L139 510L143 489H157L161 510Z" fill={gold} />
        <circle cx="150" cy="506" r="5" fill={`url(#${id}gem)`} />
        {half}
        <g transform="matrix(-1 0 0 1 300 0)">{half}</g>
        <path d="M150 14C164 46 170 88 163 158H137C130 88 136 46 150 14Z" fill={gold} />
        <path d="M150 44C157 72 159 104 156 150H144C141 104 143 72 150 44Z" fill="#6e0d0a" />
        <path d="M150 58V146" stroke="#c4574a" strokeWidth="2" />
        <path d="M134 158H166L170 190L160 236L150 250L140 236L130 190Z" fill={gold} />
        <path d="M143 212H157L150 238Z" fill="#6e0d0a" />
        <path d="M150 158L165 178L150 200L135 178Z" fill={`url(#${id}gem)`} />
      </g>
    </svg>
  )
}

/** The icon of the blessed scroll. */
export const ScrollDrawing = () => (
  <svg viewBox="0 0 32 32" className="h-full w-full" aria-hidden="true">
    <rect width="32" height="32" fill="#17120c" />
    <g transform="rotate(-35 16 16)" stroke="#3b2a12" strokeWidth="0.8">
      <rect x="5" y="9" width="22" height="14" fill="#e9d9ac" />
      <rect x="3" y="7.5" width="4.5" height="17" rx="2" fill="#c9a75c" />
      <rect x="24.5" y="7.5" width="4.5" height="17" rx="2" fill="#c9a75c" />
      <path d="M16 11l1.4 3.4 3.6.3-2.7 2.4.8 3.6-3.1-1.9-3.1 1.9.8-3.6-2.7-2.4 3.6-.3z" fill="#5b7fe0" />
    </g>
  </svg>
)
