import type { L2Class } from '../data/classes'

export type Result = 'exact' | 'partial' | 'wrong'

export const ATTRIBUTES = [
  { key: 'race', label: 'Rasa' },
  { key: 'type', label: 'Typ' },
  { key: 'weapons', label: 'Zbrane' },
  { key: 'role', label: 'Rola' },
  { key: 'summon', label: 'Summon' },
  { key: 'buffScope', label: 'Dosah buffov' },
] as const

/** Slovak text for general values. Game terms (races, weapons, roles) stay in English. */
const VALUE_TEXT: Record<string, string> = {
  Yes: 'Áno',
  No: 'Nie',
  None: 'Žiadny',
  'Single target': 'Jeden cieľ',
  Party: 'Party',
  'Clan / Alliance': 'Clan / Aliancia',
}

export const valueText = (value: string | readonly string[]): string =>
  [value].flat().map((v) => VALUE_TEXT[v] ?? v).join(', ')

export type AttributeKey = (typeof ATTRIBUTES)[number]['key']

export function compareValue(
  guess: string | readonly string[],
  answer: string | readonly string[],
): Result {
  const a = new Set(typeof guess === 'string' ? [guess] : guess)
  const b = new Set(typeof answer === 'string' ? [answer] : answer)
  const shared = [...a].filter((value) => b.has(value)).length
  if (shared === a.size && shared === b.size) return 'exact'
  return shared > 0 ? 'partial' : 'wrong'
}

export const compareClasses = (guess: L2Class, answer: L2Class): Result[] =>
  ATTRIBUTES.map(({ key }) => compareValue(guess[key], answer[key]))
