import type { L2Class } from '../data/classes'
import { ClassPlaceholder } from './ClassPlaceholder'
import { SmartImage } from './SmartImage'

export const ClassIcon = ({ entry, className }: { entry: L2Class; className: string }) => (
  <SmartImage
    src={`${import.meta.env.BASE_URL}images/classes/${entry.slug}.webp`}
    alt=""
    className={`object-contain ${className}`}
    placeholder={<ClassPlaceholder cls={entry} />}
  />
)
