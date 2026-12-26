export type Mode = 'classes' | 'items' | 'music' | 'practice'

export const MODES: { id: Mode; label: string }[] = [
  { id: 'classes', label: 'Classy' },
  { id: 'items', label: 'Itemy' },
  { id: 'music', label: 'Hudba' },
  { id: 'practice', label: 'Tréning' },
]
