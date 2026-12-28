import type { Skill } from '../data/skills'
import { SmartImage } from './SmartImage'

const SkillPlaceholder = ({ name }: { name: string }) => (
  <svg viewBox="0 0 64 64" className="block h-full w-full" aria-hidden="true">
    <rect width="64" height="64" fill="#1d2f5c" />
    <text x="32" y="41" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">
      {name.slice(0, 2)}
    </text>
  </svg>
)

export const SkillIcon = ({ skill, className }: { skill: Skill; className: string }) => (
  <SmartImage
    src={`${import.meta.env.BASE_URL}images/skills/${skill.icon}.png`}
    alt=""
    className={`object-contain ${className}`}
    placeholder={<SkillPlaceholder name={skill.name} />}
  />
)
