export type Race = 'Human' | 'Elf' | 'Dark Elf' | 'Orc' | 'Dwarf'
export type ClassType = 'Fighter' | 'Mystic'
export type Weapon =
  | 'Sword'
  | 'Two-handed Sword'
  | 'Blunt'
  | 'Dagger'
  | 'Bow'
  | 'Spear'
  | 'Dual Swords'
  | 'Fists'
  | 'Magic Weapon'
export type Role =
  | 'Tank'
  | 'Melee DPS'
  | 'Archer'
  | 'Nuker'
  | 'Healer'
  | 'Buffer'
  | 'Summoner'
  | 'Spoiler'
  | 'Crafter'
export type YesNo = 'Yes' | 'No'
/** Who receives the main buffs of a class that has the Buffer role. */
export type BuffScope = 'None' | 'Single target' | 'Party' | 'Clan / Alliance'

export interface L2Class {
  slug: string
  name: string
  race: Race
  type: ClassType
  weapons: readonly Weapon[]
  role: readonly Role[]
  /** Has its own summon: servitor, pet or golem. Cubics do not count. */
  summon: YesNo
  buffScope: BuffScope
}

const define = (
  name: string,
  race: Race,
  type: ClassType,
  weapons: readonly Weapon[],
  role: readonly Role[],
  summon: YesNo = 'No',
  buffScope: BuffScope = 'None',
): L2Class => ({
  slug: name.toLowerCase().replaceAll(' ', '-'),
  name,
  race,
  type,
  weapons,
  role,
  summon,
  buffScope,
})

/*
 * Source: Interlude class pages on https://l2hub.info/il/classes.
 * - Fighter weapons: the weapon mastery skills of the class.
 * - Overlord and Warcryer "Blunt": the Hammer Crush skill needs a blunt weapon.
 * - Mystic "Magic Weapon": the Weapon Mastery skill of mystics does not name a
 *   weapon type. The value is a game convention, thus each line has a TODO.
 */
export const CLASSES: readonly L2Class[] = [
  define('Gladiator', 'Human', 'Fighter', ['Sword', 'Blunt', 'Dual Swords'], ['Melee DPS']),
  define('Warlord', 'Human', 'Fighter', ['Spear'], ['Melee DPS']),
  define('Paladin', 'Human', 'Fighter', ['Sword', 'Blunt'], ['Tank']),
  define('Dark Avenger', 'Human', 'Fighter', ['Sword', 'Blunt'], ['Tank'], 'Yes'),
  define('Treasure Hunter', 'Human', 'Fighter', ['Dagger'], ['Melee DPS']),
  define('Hawkeye', 'Human', 'Fighter', ['Bow'], ['Archer']),

  define('Sorcerer', 'Human', 'Mystic', ['Magic Weapon'], ['Nuker']), // TODO: verify weapon
  define('Necromancer', 'Human', 'Mystic', ['Magic Weapon'], ['Nuker', 'Summoner'], 'Yes'), // TODO: verify weapon
  define('Warlock', 'Human', 'Mystic', ['Magic Weapon'], ['Summoner'], 'Yes'), // TODO: verify weapon
  define('Bishop', 'Human', 'Mystic', ['Magic Weapon'], ['Healer']), // TODO: verify weapon
  define('Prophet', 'Human', 'Mystic', ['Magic Weapon'], ['Buffer'], 'No', 'Single target'), // TODO: verify weapon

  define('Temple Knight', 'Elf', 'Fighter', ['Sword', 'Blunt'], ['Tank']),
  define('Swordsinger', 'Elf', 'Fighter', ['Sword', 'Blunt'], ['Buffer', 'Melee DPS'], 'No', 'Party'),
  define('Plainswalker', 'Elf', 'Fighter', ['Dagger'], ['Melee DPS']),
  define('Silver Ranger', 'Elf', 'Fighter', ['Bow'], ['Archer']),

  define('Spellsinger', 'Elf', 'Mystic', ['Magic Weapon'], ['Nuker']), // TODO: verify weapon
  define('Elemental Summoner', 'Elf', 'Mystic', ['Magic Weapon'], ['Summoner'], 'Yes'), // TODO: verify weapon
  define('Elven Elder', 'Elf', 'Mystic', ['Magic Weapon'], ['Healer', 'Buffer'], 'No', 'Single target'), // TODO: verify weapon

  define('Shillien Knight', 'Dark Elf', 'Fighter', ['Sword', 'Blunt'], ['Tank']),
  define('Bladedancer', 'Dark Elf', 'Fighter', ['Dual Swords'], ['Buffer', 'Melee DPS'], 'No', 'Party'),
  define('Abyss Walker', 'Dark Elf', 'Fighter', ['Dagger'], ['Melee DPS']),
  define('Phantom Ranger', 'Dark Elf', 'Fighter', ['Bow'], ['Archer']),

  define('Spellhowler', 'Dark Elf', 'Mystic', ['Magic Weapon'], ['Nuker']), // TODO: verify weapon
  define('Phantom Summoner', 'Dark Elf', 'Mystic', ['Magic Weapon'], ['Summoner'], 'Yes'), // TODO: verify weapon
  define('Shillien Elder', 'Dark Elf', 'Mystic', ['Magic Weapon'], ['Healer', 'Buffer'], 'No', 'Single target'), // TODO: verify weapon

  define('Destroyer', 'Orc', 'Fighter', ['Sword', 'Two-handed Sword', 'Blunt', 'Spear'], ['Melee DPS']),
  define('Tyrant', 'Orc', 'Fighter', ['Fists'], ['Melee DPS']),

  define('Overlord', 'Orc', 'Mystic', ['Magic Weapon', 'Blunt'], ['Buffer'], 'No', 'Clan / Alliance'), // TODO: verify Magic Weapon
  define('Warcryer', 'Orc', 'Mystic', ['Magic Weapon', 'Blunt'], ['Buffer'], 'No', 'Party'), // TODO: verify Magic Weapon

  define('Bounty Hunter', 'Dwarf', 'Fighter', ['Blunt', 'Spear'], ['Melee DPS', 'Spoiler']),
  define('Warsmith', 'Dwarf', 'Fighter', ['Blunt', 'Spear'], ['Melee DPS', 'Crafter'], 'Yes'),
]

const BY_SLUG = new Map(CLASSES.map((c) => [c.slug, c]))

export const findClass = (slug: string): L2Class | undefined => BY_SLUG.get(slug)

export function getClass(slug: string): L2Class {
  const found = BY_SLUG.get(slug)
  if (!found) throw new Error(`Unknown class: ${slug}`)
  return found
}
