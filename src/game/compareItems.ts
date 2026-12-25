import { GRADES, type Item } from '../data/items'
import type { Tile } from './catalog'

const VALUE_TEXT: Record<string, string> = {
  Weapon: 'Zbraň',
  Armor: 'Výzbroj',
  Jewelry: 'Šperk',
  None: 'Žiadny',
  Other: 'Iný',
}
const text = (value: string) => VALUE_TEXT[value] ?? value

export const ITEM_COLUMNS = ['Kategória', 'Druh', 'Slot', 'Grade', 'Stat', 'Váha'] as const

export const statName = ({ category, slot }: Item): string =>
  category === 'Weapon' ? 'P. Atk' : category === 'Jewelry' ? 'M. Def' : slot === 'Shield' ? 'Shield Def' : 'P. Def'

const same = (label: string, guess: string, answer: string): Tile => ({
  label,
  value: text(guess),
  result: guess === answer ? 'exact' : 'wrong',
})

const ordered = (label: string, value: string, guess: number, answer: number): Tile =>
  guess === answer
    ? { label, value, result: 'exact' }
    : { label, value, result: 'wrong', hint: answer > guess ? 'higher' : 'lower' }

export function compareItems(guess: Item, answer: Item): Tile[] {
  const [category, kind, slot, grade, stat, weight] = ITEM_COLUMNS
  const statText = `${statName(guess)} ${guess.stat}`
  return [
    same(category, guess.category, answer.category),
    same(kind, guess.kind, answer.kind),
    same(slot, guess.slot, answer.slot),
    ordered(grade, guess.grade, GRADES.indexOf(guess.grade), GRADES.indexOf(answer.grade)),
    // P. Atk and M. Def are different stats, so a comparison of the numbers has no meaning.
    statName(guess) === statName(answer)
      ? ordered(stat, statText, guess.stat, answer.stat)
      : { label: stat, value: statText, result: 'wrong' },
    ordered(weight, String(guess.weight), guess.weight, answer.weight),
  ]
}
