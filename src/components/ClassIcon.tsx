import { classImage } from '../config/victoryCard'
import type { L2Class } from '../data/classes'
import { ClassPlaceholder } from './placeholders'
import { SmartImage } from './SmartImage'

export const ClassIcon = ({ cls, className }: { cls: L2Class; className: string }) => (
  <SmartImage src={classImage(cls.slug)} alt="" className={`object-contain ${className}`} placeholder={<ClassPlaceholder cls={cls} />} />
)
