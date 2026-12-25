import { CharacterCard } from './components/CharacterCard'
import { ClassIcon } from './components/ClassIcon'
import { ItemCard, ItemIcon } from './components/ItemIcon'
import { CLASSES } from './data/classes'
import { ITEMS } from './data/items'
import { createCatalog } from './game/catalog'
import { ATTRIBUTES, compareClasses, valueText } from './game/compare'
import { compareItems, ITEM_COLUMNS } from './game/compareItems'

export const CLASS_GAME = createCatalog({
  storageKey: 'l2dle',
  entries: CLASSES,
  columns: ATTRIBUTES.map(({ label }) => label),
  results: ['exact', 'partial', 'wrong'],
  compare: (guess, answer) => {
    const results = compareClasses(guess, answer)
    return ATTRIBUTES.map(({ key, label }, i) => ({ label, value: valueText(guess[key]), result: results[i]! }))
  },
  Icon: ClassIcon,
  Card: CharacterCard,
  text: {
    share: 'L2dle',
    intro: 'Uhádni druhý prestup z Lineage 2. Po uhádnutí môžeš hneď hrať ďalšiu classu.',
    column: 'Classa',
    list: 'Classy',
    pick: 'Tipni si classu',
    placeholder: 'Napíš názov classy',
    noMatch: (query) => `Žiadna zostávajúca classa neobsahuje „${query}“. Skontroluj názov.`,
    next: 'Hrať ďalšiu classu',
    solved: 'Uhádnuté classy',
  },
})

export const ITEM_GAME = createCatalog({
  storageKey: 'l2dle:items',
  entries: ITEMS,
  columns: ITEM_COLUMNS,
  results: ['exact', 'wrong'],
  compare: compareItems,
  Icon: ItemIcon,
  Card: ItemCard,
  text: {
    share: 'L2dle itemy',
    intro: 'Uhádni zbraň, výzbroj alebo šperk od No grade po S grade. Šípka ukazuje, či je hľadaná hodnota vyššia alebo nižšia.',
    column: 'Item',
    list: 'Itemy',
    pick: 'Tipni si item',
    placeholder: 'Napíš názov itemu',
    noMatch: (query) => `Žiadny zostávajúci item neobsahuje „${query}“. Skontroluj názov.`,
    next: 'Hrať ďalší item',
    solved: 'Uhádnuté itemy',
  },
})
