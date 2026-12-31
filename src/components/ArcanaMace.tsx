import { useId } from 'react'

/** A drawing of the weapon, upright, in the coordinates of `WeaponView` (300 × 560). */
export function ArcanaMace({ className, viewBox = '0 0 300 560' }: { className?: string; viewBox?: string }) {
  // Two drawings can be on the page, so each one has its own gradients.
  const id = useId()
  const gold = `url(#${id}gold)`
  const steel = `url(#${id}steel)`
  const wing = (
    <>
      <path d="M156 168C176 160 196 140 199 106C202 78 190 54 170 36C180 62 180 84 168 100C162 108 157 116 156 126Z" fill={steel} />
      <path d="M170 36C190 54 202 78 199 106C196 140 176 160 156 168C180 150 189 128 188 102C187 76 181 56 170 36Z" fill={gold} />
      <path d="M158 178C180 178 202 168 216 146C210 178 188 198 157 198Z" fill={gold} />
      <path d="M158 183C178 184 194 177 206 164" fill="none" stroke="#fff3c4" strokeWidth="1.5" opacity="0.7" />
    </>
  )
  return (
    <svg viewBox={viewBox} className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}gold`}>
          <stop offset="0" stopColor="#6b4a17" />
          <stop offset="0.4" stopColor="#f0d58a" />
          <stop offset="0.6" stopColor="#c0923c" />
          <stop offset="1" stopColor="#5a3b10" />
        </linearGradient>
        <linearGradient id={`${id}steel`}>
          <stop offset="0" stopColor="#5c6474" />
          <stop offset="0.45" stopColor="#f1f4fa" />
          <stop offset="1" stopColor="#717b8e" />
        </linearGradient>
        <radialGradient id={`${id}gem`} cx="0.4" cy="0.3">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.35" stopColor="#9fc4ff" />
          <stop offset="1" stopColor="#2b3f9a" />
        </radialGradient>
      </defs>
      <g stroke="#1c150a" strokeWidth="1.2" strokeLinejoin="round">
        <path d="M145 190H155L154 500H146Z" fill={steel} />
        <path d="M144 380H156V480H144Z" fill="#4a2f3c" />
        {[392, 408, 424, 440, 456].map((y) => (
          <path key={y} d={`M144 ${y + 8}L156 ${y}V${y + 4}L144 ${y + 12}Z`} fill={gold} strokeWidth="0.6" />
        ))}
        {[212, 288, 372, 480].map((y) => (
          <rect key={y} x="140" y={y} width="20" height="9" rx="3" fill={gold} />
        ))}
        <path d="M150 542L139 510L143 489H157L161 510Z" fill={gold} />
        <circle cx="150" cy="506" r="5" fill={`url(#${id}gem)`} />
        {wing}
        <g transform="matrix(-1 0 0 1 300 0)">{wing}</g>
        <path d="M150 22L161 78L156 118H144L139 78Z" fill={steel} />
        <path d="M150 22V118" stroke="#6d7688" />
        <path d="M137 172L150 212L163 172L158 160H142Z" fill={gold} />
        <circle cx="150" cy="143" r="21" fill={gold} />
        <circle cx="150" cy="143" r="15" fill={`url(#${id}gem)`} />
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
