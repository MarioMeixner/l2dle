import { classImage } from '../config/victoryCard'
import type { L2Class } from '../data/classes'
import { ClassPlaceholder } from './placeholders'
import { SmartImage } from './SmartImage'

export const ClassIcon = ({ entry, className }: { entry: L2Class; className: string }) => (
  <SmartImage src={classImage(entry.slug)} alt="" className={`object-contain ${className}`} placeholder={<ClassPlaceholder cls={entry} />} />
)
