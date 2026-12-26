import type { Item } from '../data/items'
import { SmartImage } from './SmartImage'

const COLOR = { Weapon: '#8a4a3a', Armor: '#4f6a8a', Jewelry: '#8a6d2f' } as const

const ItemPlaceholder = ({ item }: { item: Item }) => (
  <svg viewBox="0 0 64 64" className="block h-full w-full" aria-hidden="true">
    <rect width="64" height="64" fill={COLOR[item.category]} />
    <text x="32" y="41" textAnchor="middle" fontSize="26" fontWeight="700" fill="#fff">
      {item.name.slice(0, 2)}
    </text>
  </svg>
)

/** The icon has the grade tag of the game in its bottom right corner. */
export const ItemIcon = ({ entry, className }: { entry: Item; className: string }) => (
  <span className={`item-icon block ${className}`}>
    <SmartImage
      src={`${import.meta.env.BASE_URL}images/items/${entry.icon}.png`}
      alt=""
      className="h-full w-full object-contain"
      placeholder={<ItemPlaceholder item={entry} />}
    />
    <span role="img" aria-label={`Grade ${entry.grade}`} className="grade-tag">
      {entry.grade.toUpperCase()}
    </span>
  </span>
)
