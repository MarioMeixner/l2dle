import type { CSSProperties, ReactNode } from 'react'
import { weaponGlow } from '../game/enchant'

export const WeaponIcon = () => (
  <img
    src={`${import.meta.env.BASE_URL}images/items/weapon_arcana_mace_i00.png`}
    alt="Arcana Mace"
    className="block h-full w-full"
  />
)

/** The icon with the glow of its enchant level. */
export function MaceIcon({ level, className = '', children }: { level: number; className?: string; children?: ReactNode }) {
  const glow = weaponGlow(level)
  return (
    <div
      className={`weapon-icon ${className}`}
      data-glow={glow?.color}
      style={glow ? ({ '--power': glow.power } as CSSProperties) : undefined}
    >
      <WeaponIcon />
      {children}
    </div>
  )
}
