export type Mode = 'classes' | 'items' | 'music' | 'skills' | 'practice'

export const MODES: { id: Mode; label: string }[] = [
  { id: 'classes', label: 'Classy' },
  { id: 'items', label: 'Itemy' },
  { id: 'music', label: 'Hudba' },
  { id: 'skills', label: 'Skilly' },
  { id: 'practice', label: 'Tréning' },
]
