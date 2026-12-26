export type ItemCategory = 'Weapon' | 'Armor' | 'Jewelry'
export type ItemKind =
  | 'Sword'
  | 'Blunt'
  | 'Dagger'
  | 'Bow'
  | 'Spear'
  | 'Dual Swords'
  | 'Fists'
  | 'Other'
  | 'Heavy'
  | 'Light'
  | 'Robe'
  | 'None'
export type ItemSlot =
  | 'One-handed'
  | 'Two-handed'
  | 'Shield'
  | 'Upper Body'
  | 'Lower Body'
  | 'Full Body'
  | 'Helmet'
  | 'Gloves'
  | 'Boots'
  | 'Ring'
  | 'Earring'
  | 'Necklace'
/** From the lowest grade to the highest grade. */
export const GRADES = ['No', 'D', 'C', 'B', 'A', 'S'] as const
export type Grade = (typeof GRADES)[number]

export interface Item {
  slug: string
  name: string
  category: ItemCategory
  kind: ItemKind
  slot: ItemSlot
  grade: Grade
  /** Weapon: P. Atk. Armor: P. Def. Shield: shield defense. Jewelry: M. Def. */
  stat: number
  weight: number
  /** File name in public/images/items, without the extension. Some items share an icon. */
  icon: string
}

const define = (
  name: string,
  category: ItemCategory,
  kind: ItemKind,
  slot: ItemSlot,
  grade: Grade,
  stat: number,
  weight: number,
  icon: string,
): Item => ({
  slug: name.toLowerCase().replaceAll("'", '').replace(/[^a-z0-9]+/g, '-'),
  name,
  category,
  kind,
  slot,
  grade,
  stat,
  weight,
  icon,
})

/*
 * Source: Interlude item lists on https://l2hub.info/il/items, without enchant.
 * Only items that a player can get. Not in the list:
 * - Shadow, event, sealed, traveler and pet items, and fishing rods.
 * - Variants with a special ability or an armor type. Each name is here one time.
 * - No, D, C and B grade dual swords from two different swords.
 * - Apella items.
 * - Items below the highest stat for their category, kind, slot and grade. Items with an equal stat stay.
 */
export const ITEMS: readonly Item[] = [
  define('Long Spear', 'Weapon', 'Spear', 'Two-handed', 'No', 31, 2120, 'weapon_long_spear_i00'),
  define('Falchion', 'Weapon', 'Sword', 'One-handed', 'No', 31, 1530, 'weapon_falchion_i00'),
  define('Iron Hammer', 'Weapon', 'Blunt', 'One-handed', 'No', 31, 1850, 'weapon_iron_hammer_i00'),
  define('Voodoo Doll', 'Weapon', 'Other', 'One-handed', 'No', 25, 630, 'weapon_voodoo_doll_i00'),
  define('Buzdygan', 'Weapon', 'Blunt', 'One-handed', 'No', 31, 1800, 'weapon_buzdygan_i00'),
  define('Mage Staff', 'Weapon', 'Blunt', 'Two-handed', 'No', 30, 1050, 'weapon_apprentices_staff_i00'),
  define('Sword Breaker', 'Weapon', 'Dagger', 'One-handed', 'No', 27, 1110, 'weapon_sword_breaker_i00'),
  define("Viper's Fang", 'Weapon', 'Fists', 'Two-handed', 'No', 38, 1560, 'weapon_vipers_canine_i00'),
  define('Composition Bow', 'Weapon', 'Bow', 'Two-handed', 'No', 64, 1880, 'weapon_composition_bow_i00'),
  define('Crucifix of Blessing', 'Weapon', 'Other', 'One-handed', 'No', 25, 620, 'weapon_crucifix_of_blessing_i00'),
  define('Zweihander', 'Weapon', 'Sword', 'Two-handed', 'No', 38, 1530, 'weapon_zweihander_i00'),
  define('Claymore', 'Weapon', 'Sword', 'Two-handed', 'D', 112, 2090, 'weapon_claymore_i00'),
  define('Bonebreaker', 'Weapon', 'Blunt', 'One-handed', 'D', 92, 1720, 'weapon_bonebreaker_i00'),
  define('Mithril Dagger', 'Weapon', 'Dagger', 'One-handed', 'D', 80, 1060, 'weapon_mithril_dagger_i00'),
  define('Scallop Jamadhr', 'Weapon', 'Fists', 'Two-handed', 'D', 112, 1520, 'weapon_scallop_jamadhr_i00'),
  define('Light Crossbow', 'Weapon', 'Bow', 'Two-handed', 'D', 191, 1810, 'weapon_cyclone_bow_i00'),
  define('Glaive', 'Weapon', 'Spear', 'Two-handed', 'D', 92, 2050, 'weapon_glaive_i00'),
  define('Demon Fangs', 'Weapon', 'Other', 'One-handed', 'D', 67, 1600, 'weapon_demon_fangs_i00'),
  define('Elven Long Sword', 'Weapon', 'Sword', 'One-handed', 'D', 92, 1440, 'weapon_elven_long_sword_i00'),
  define('Bastard Sword*Bastard Sword', 'Weapon', 'Dual Swords', 'Two-handed', 'D', 96, 2470, 'weapon_dual_sword_i00'),
  define('Spinebone Sword*Spinebone Sword', 'Weapon', 'Dual Swords', 'Two-handed', 'D', 96, 2520, 'weapon_dual_sword_i00'),
  define("Artisan's Sword*Artisan's Sword", 'Weapon', 'Dual Swords', 'Two-handed', 'D', 96, 2480, 'weapon_dual_sword_i00'),
  define("Knight's Sword*Knight's Sword", 'Weapon', 'Dual Swords', 'Two-handed', 'D', 96, 2460, 'weapon_dual_sword_i00'),
  define('Titan Hammer', 'Weapon', 'Blunt', 'Two-handed', 'D', 96, 2100, 'weapon_giants_hammer_i00'),
  define('Samurai Longsword', 'Weapon', 'Sword', 'One-handed', 'C', 156, 1380, 'weapon_samurai_longsword_i00'),
  define('Crystal Dagger', 'Weapon', 'Dagger', 'One-handed', 'C', 136, 1000, 'weapon_crystal_dagger_i00'),
  define('Great Pata', 'Weapon', 'Fists', 'Two-handed', 'C', 190, 1460, 'weapon_great_pata_i00'),
  define('Eminence Bow', 'Weapon', 'Bow', 'Two-handed', 'C', 323, 1720, 'weapon_eminence_bow_i00'),
  define('Orcish Poleaxe', 'Weapon', 'Spear', 'Two-handed', 'C', 156, 1950, 'weapon_orcish_poleaxe_i00'),
  define("Heathen's Book", 'Weapon', 'Other', 'One-handed', 'C', 111, 560, 'weapon_heathens_book_i00'),
  define('Yaksa Mace', 'Weapon', 'Blunt', 'One-handed', 'C', 156, 1640, 'weapon_yaksa_mace_i00'),
  define('Shamshir*Shamshir', 'Weapon', 'Dual Swords', 'Two-handed', 'C', 190, 2330, 'weapon_dual_sword_i00'),
  define('Katana*Katana', 'Weapon', 'Dual Swords', 'Two-handed', 'C', 190, 2270, 'weapon_dual_sword_i00'),
  define('Spirit Sword*Spirit Sword', 'Weapon', 'Dual Swords', 'Two-handed', 'C', 190, 2240, 'weapon_dual_sword_i00'),
  define('Raid Sword*Raid Sword', 'Weapon', 'Dual Swords', 'Two-handed', 'C', 190, 2250, 'weapon_dual_sword_i00'),
  define('Berserker Blade', 'Weapon', 'Sword', 'Two-handed', 'C', 190, 1380, 'weapon_berserker_blade_i00'),
  define('Dwarven Hammer', 'Weapon', 'Blunt', 'Two-handed', 'C', 190, 2010, 'weapon_dwarven_hammer_i00'),
  define('Sword of Damascus', 'Weapon', 'Sword', 'One-handed', 'B', 194, 1350, 'weapon_sword_of_damascus_i00'),
  define('Lance', 'Weapon', 'Spear', 'Two-handed', 'B', 194, 1920, 'weapon_lancia_i00'),
  define("Deadman's Glory", 'Weapon', 'Blunt', 'One-handed', 'B', 194, 1600, 'weapon_deadmans_glory_i00'),
  define('Art of Battle Axe', 'Weapon', 'Blunt', 'One-handed', 'B', 194, 1570, 'weapon_art_of_battle_axe_i00'),
  define('Demon Dagger', 'Weapon', 'Dagger', 'One-handed', 'B', 170, 970, 'weapon_demons_sword_i00'),
  define('Bellion Cestus', 'Weapon', 'Fists', 'Two-handed', 'B', 236, 1390, 'weapon_bellion_cestus_i00'),
  define('Bow of Peril', 'Weapon', 'Bow', 'Two-handed', 'B', 400, 1700, 'weapon_hazard_bow_i00'),
  define('Samurai Long Sword*Samurai Long Sword', 'Weapon', 'Dual Swords', 'Two-handed', 'B', 236, 2080, 'weapon_dual_sword_i00'),
  define('Guardian Sword', 'Weapon', 'Sword', 'Two-handed', 'B', 236, 1930, 'weapon_guardians_sword_i00'),
  define('Star Buster', 'Weapon', 'Blunt', 'Two-handed', 'B', 236, 1930, 'weapon_star_buster_i00'),
  define("Sirra's Blade", 'Weapon', 'Sword', 'One-handed', 'A', 251, 1300, 'weapon_sirr_blade_i00'),
  define('Sword of Ipos', 'Weapon', 'Sword', 'Two-handed', 'A', 305, 1820, 'weapon_sword_of_ipos_i00'),
  define("Barakiel's Axe", 'Weapon', 'Blunt', 'One-handed', 'A', 251, 1550, 'weapon_barakiel_axe_i00'),
  define("Behemoth's Tuning Fork", 'Weapon', 'Blunt', 'Two-handed', 'A', 305, 1890, 'weapon_tuning_fork_of_behemoth_i00'),
  define('Naga Storm', 'Weapon', 'Dagger', 'One-handed', 'A', 220, 930, 'weapon_naga_storm_i00'),
  define("Tiphon's Spear", 'Weapon', 'Spear', 'Two-handed', 'A', 251, 1820, 'weapon_tiphon_spear_i00'),
  define("Shyeed's Bow", 'Weapon', 'Bow', 'Two-handed', 'A', 570, 1640, 'weapon_shyid_bow_i00'),
  define("Sobekk's Hurricane", 'Weapon', 'Fists', 'Two-handed', 'A', 305, 1330, 'weapon_sobekk_hurricane_i00'),
  define('Damascus*Tallum Blade', 'Weapon', 'Dual Swords', 'Two-handed', 'A', 305, 1890, 'weapon_dual_sword_i00'),
  define('Forgotten Blade', 'Weapon', 'Sword', 'One-handed', 'S', 281, 1300, 'weapon_forgotten_blade_i00'),
  define('Basalt Battlehammer', 'Weapon', 'Blunt', 'One-handed', 'S', 281, 1570, 'weapon_basalt_battlehammer_i00'),
  define('Angel Slayer', 'Weapon', 'Dagger', 'One-handed', 'S', 246, 950, 'weapon_angel_slayer_i00'),
  define('Dragon Hunter Axe', 'Weapon', 'Blunt', 'Two-handed', 'S', 342, 1820, 'weapon_dragon_hunter_axe_i00'),
  define('Saint Spear', 'Weapon', 'Spear', 'Two-handed', 'S', 281, 1800, 'weapon_saint_spear_i00'),
  define('Demon Splinter', 'Weapon', 'Fists', 'Two-handed', 'S', 342, 1350, 'weapon_demon_splinter_i00'),
  define("Heaven's Divider", 'Weapon', 'Sword', 'Two-handed', 'S', 342, 1380, 'weapon_heavens_divider_i00'),
  define("Tallum Blade*Dark Legion's Edge", 'Weapon', 'Dual Swords', 'Two-handed', 'S', 342, 2080, 'weapon_dual_sword_i00'),
  define('Draconic Bow', 'Weapon', 'Bow', 'Two-handed', 'S', 581, 1650, 'weapon_draconic_bow_i00'),
  define('Bronze Breastplate', 'Armor', 'Heavy', 'Upper Body', 'No', 68, 8920, 'armor_t34_u_i00'),
  define('Hard Leather Shirt', 'Armor', 'Light', 'Upper Body', 'No', 53, 4720, 'armor_t30_u_i00'),
  define('Hard Leather Gaiters', 'Armor', 'Light', 'Lower Body', 'No', 33, 1610, 'armor_t30_l_i00'),
  define('Bronze Gaiters', 'Armor', 'Heavy', 'Lower Body', 'No', 43, 3960, 'armor_t34_l_i00'),
  define('Boots', 'Armor', 'None', 'Boots', 'No', 17, 1310, 'armor_t30_b_i00'),
  define('Bracer', 'Armor', 'None', 'Gloves', 'No', 17, 650, 'armor_t30_g_i00'),
  define('Bone Shield', 'Armor', 'None', 'Shield', 'No', 90, 1380, 'shield_bone_shield_i00'),
  define('Tunic of Magic', 'Armor', 'Robe', 'Upper Body', 'No', 34, 2080, 'armor_t58_u_i00'),
  define('Stockings of Magic', 'Armor', 'Robe', 'Lower Body', 'No', 21, 1030, 'armor_t58_l_i00'),
  define('Hard Leather Helmet', 'Armor', 'None', 'Helmet', 'No', 26, 640, 'armor_leather_helmet_i00'),
  define('Mithril Gloves', 'Armor', 'None', 'Gloves', 'D', 29, 630, 'armor_t46_g_i00'),
  define('Half Plate Armor', 'Armor', 'Heavy', 'Upper Body', 'D', 111, 8220, 'armor_t46_u_i00'),
  define('Plate Gaiters', 'Armor', 'Heavy', 'Lower Body', 'D', 70, 3770, 'armor_t46_l_i00'),
  define('Manticore Skin Shirt', 'Armor', 'Light', 'Upper Body', 'D', 77, 4520, 'armor_t42_u_i00'),
  define('Salamander Skin Mail', 'Armor', 'Light', 'Full Body', 'D', 136, 6100, 'armor_t45_ul_i00'),
  define('Manticore Skin Gaiters', 'Armor', 'Light', 'Lower Body', 'D', 48, 1550, 'armor_t42_l_i00'),
  define('Mithril Tunic', 'Armor', 'Robe', 'Upper Body', 'D', 52, 2010, 'armor_t51_u_i00'),
  define("Sage's Rag", 'Armor', 'Robe', 'Full Body', 'D', 90, 2580, 'armor_t44_ul_i00'),
  define('Mithril Stockings', 'Armor', 'Robe', 'Lower Body', 'D', 32, 980, 'armor_t51_l_i00'),
  define('Ogre Power Gauntlets', 'Armor', 'None', 'Gloves', 'D', 29, 620, 'armor_t45_g_i00'),
  define('Square Shield', 'Armor', 'None', 'Shield', 'D', 154, 1310, 'shield_square_shield_i00'),
  define('Assault Boots', 'Armor', 'None', 'Boots', 'D', 29, 1240, 'armor_t44_b_i00'),
  define('Plate Helmet', 'Armor', 'None', 'Helmet', 'D', 44, 630, 'armor_leather_helmet_i00'),
  define('Salamander Skin Boots', 'Armor', 'None', 'Boots', 'D', 29, 1230, 'armor_t45_b_i00'),
  define('Plate Boots', 'Armor', 'None', 'Boots', 'D', 29, 1240, 'armor_t46_b_i00'),
  define("Sage's Worn Gloves", 'Armor', 'None', 'Gloves', 'D', 29, 630, 'armor_t44_g_i00'),
  define('Plate Shield', 'Armor', 'None', 'Shield', 'D', 154, 1310, 'shield_plate_shield_i00'),
  define('Dwarven Chain Mail Shirt', 'Armor', 'Heavy', 'Upper Body', 'C', 129, 8070, 'armor_t60_u_i00'),
  define('Full Plate Armor', 'Armor', 'Heavy', 'Full Body', 'C', 239, 10480, 'armor_t62_ul_i00'),
  define('Dwarven Chain Gaiters', 'Armor', 'Heavy', 'Lower Body', 'C', 80, 3620, 'armor_t60_l_i00'),
  define('Theca Leather Armor', 'Armor', 'Light', 'Upper Body', 'C', 106, 4370, 'armor_t63_u_i00'),
  define('Drake Leather Armor', 'Armor', 'Light', 'Full Body', 'C', 179, 5800, 'armor_t21_ul_i00'),
  define('Theca Leather Gaiters', 'Armor', 'Light', 'Lower Body', 'C', 66, 1530, 'armor_t63_l_i00'),
  define('Robe of Seal', 'Armor', 'Robe', 'Full Body', 'C', 105, 2500, 'armor_t44_ul_i00'),
  define('Divine Tunic', 'Armor', 'Robe', 'Upper Body', 'C', 74, 1980, 'armor_t57_u_i00'),
  define('Divine Stockings', 'Armor', 'Robe', 'Lower Body', 'C', 46, 960, 'armor_t57_l_i00'),
  define('Full Plate Helmet', 'Armor', 'None', 'Helmet', 'C', 58, 600, 'armor_leather_helmet_i00'),
  define('Drake Leather Boots', 'Armor', 'None', 'Boots', 'C', 39, 1210, 'armor_t21_b_i00'),
  define('Full Plate Boots', 'Armor', 'None', 'Boots', 'C', 39, 1200, 'armor_t62_b_i00'),
  define('Drake Leather Gloves', 'Armor', 'None', 'Gloves', 'C', 39, 600, 'armor_t21_g_i00'),
  define('Full Plate Gauntlets', 'Armor', 'None', 'Gloves', 'C', 39, 600, 'armor_t62_g_i00'),
  define('Divine Gloves', 'Armor', 'None', 'Gloves', 'C', 39, 610, 'armor_t57_g_i00'),
  define('Full Plate Shield', 'Armor', 'None', 'Shield', 'C', 203, 1220, 'shield_full_plate_shield_i00'),
  define('Doom Shield', 'Armor', 'None', 'Shield', 'B', 230, 1200, 'shield_doom_shield_i00'),
  define('Blue Wolf Breastplate', 'Armor', 'Heavy', 'Upper Body', 'B', 166, 7820, 'armor_t68_u_i00'),
  define('Boots of Doom', 'Armor', 'None', 'Boots', 'B', 44, 1130, 'armor_t71_b_i02'),
  define('Blue Wolf Gaiters', 'Armor', 'Heavy', 'Lower Body', 'B', 104, 3370, 'armor_t68_l_i00'),
  define('Doom Plate Armor', 'Armor', 'Heavy', 'Full Body', 'B', 270, 9980, 'armor_t71_ul_i00'),
  define("Zubei's Leather Shirt", 'Armor', 'Light', 'Upper Body', 'B', 117, 4330, 'armor_t65_u_i00'),
  define("Zubei's Leather Gaiters", 'Armor', 'Light', 'Lower Body', 'B', 73, 1480, 'armor_t65_l_i00'),
  define('Blue Wolf Leather Armor', 'Armor', 'Light', 'Full Body', 'B', 202, 5500, 'armor_t69_ul_i00'),
  define('Leather Armor of Doom', 'Armor', 'Light', 'Full Body', 'B', 202, 5500, 'armor_t72_ul_i00'),
  define('Blue Wolf Tunic', 'Armor', 'Robe', 'Upper Body', 'B', 83, 1920, 'armor_t70_u_i00'),
  define('Tunic of Doom', 'Armor', 'Robe', 'Upper Body', 'B', 83, 1900, 'armor_t73_u_i00'),
  define('Blue Wolf Stockings', 'Armor', 'Robe', 'Lower Body', 'B', 52, 920, 'armor_t70_l_i00'),
  define('Stockings of Doom', 'Armor', 'Robe', 'Lower Body', 'B', 52, 910, 'armor_t73_l_i00'),
  define('Avadon Robe', 'Armor', 'Robe', 'Full Body', 'B', 127, 2540, 'armor_t59_ul_i00'),
  define('Blue Wolf Helmet', 'Armor', 'None', 'Helmet', 'B', 66, 580, 'armor_leather_helmet_i00'),
  define('Doom Helmet', 'Armor', 'None', 'Helmet', 'B', 66, 580, 'armor_leather_helmet_i00'),
  define('Blue Wolf Boots', 'Armor', 'None', 'Boots', 'B', 44, 1130, 'armor_t68_b_i02'),
  define('Doom Gloves', 'Armor', 'None', 'Gloves', 'B', 44, 580, 'armor_t71_g_i02'),
  define('Blue Wolf Gloves', 'Armor', 'None', 'Gloves', 'B', 44, 590, 'armor_t68_g_i02'),
  define('Doom Boots', 'Armor', 'None', 'Boots', 'B', 44, 1130, 'armor_t71_b_i00'),
  define('Dark Crystal Breastplate', 'Armor', 'Heavy', 'Upper Body', 'A', 171, 7700, 'armor_t74_u_i00'),
  define('Armor of Nightmare', 'Armor', 'Heavy', 'Full Body', 'A', 293, 9580, 'armor_t80_ul_i00'),
  define('Dark Crystal Gaiters', 'Armor', 'Heavy', 'Lower Body', 'A', 107, 3320, 'armor_t74_l_i00'),
  define('Majestic Plate Armor', 'Armor', 'Heavy', 'Full Body', 'A', 293, 9200, 'armor_t83_ul_i00'),
  define('Dark Crystal Leather Armor', 'Armor', 'Light', 'Upper Body', 'A', 128, 4300, 'armor_t75_u_i00'),
  define('Dark Crystal Leggings', 'Armor', 'Light', 'Lower Body', 'A', 80, 1480, 'armor_t75_l_i00'),
  define('Nightmarish Leather Armor', 'Armor', 'Light', 'Full Body', 'A', 220, 5300, 'armor_t81_ul_i00'),
  define('Majestic Leather Armor', 'Armor', 'Light', 'Full Body', 'A', 220, 5350, 'armor_t84_ul_i00'),
  define('Tallum Tunic', 'Armor', 'Robe', 'Upper Body', 'A', 86, 1860, 'armor_t79_u_i00'),
  define('Tallum Stockings', 'Armor', 'Robe', 'Lower Body', 'A', 53, 920, 'armor_t79_l_i00'),
  define('Nightmare Robe', 'Armor', 'Robe', 'Full Body', 'A', 147, 2300, 'armor_t82_ul_i00'),
  define('Majestic Robe', 'Armor', 'Robe', 'Full Body', 'A', 147, 2330, 'armor_t85_ul_i00'),
  define('Helm of Nightmare', 'Armor', 'None', 'Helmet', 'A', 73, 560, 'armor_leather_helmet_i00'),
  define('Majestic Circlet', 'Armor', 'None', 'Helmet', 'A', 73, 550, 'armor_leather_helmet_i00'),
  define('Shield of Nightmare', 'Armor', 'None', 'Shield', 'A', 256, 1180, 'shield_shield_of_nightmare_i00'),
  define('Gauntlets of Nightmare', 'Armor', 'None', 'Gloves', 'A', 49, 550, 'armor_t80_g_i00'),
  define('Majestic Gauntlets', 'Armor', 'None', 'Gloves', 'A', 49, 540, 'armor_t83_g_i00'),
  define('Boots of Nightmare', 'Armor', 'None', 'Boots', 'A', 49, 1110, 'armor_t80_b_i00'),
  define('Majestic Boots', 'Armor', 'None', 'Boots', 'A', 49, 1110, 'armor_t83_b_i00'),
  define('Imperial Crusader Breastplate', 'Armor', 'Heavy', 'Upper Body', 'S', 205, 7620, 'armor_t88_u_i00'),
  define('Imperial Crusader Gaiters', 'Armor', 'Heavy', 'Lower Body', 'S', 128, 3260, 'armor_t88_l_i00'),
  define('Imperial Crusader Gauntlets', 'Armor', 'None', 'Gloves', 'S', 55, 540, 'armor_t88_g_i00'),
  define('Imperial Crusader Boots', 'Armor', 'None', 'Boots', 'S', 55, 1110, 'armor_t88_b_i00'),
  define('Imperial Crusader Shield', 'Armor', 'None', 'Shield', 'S', 290, 1170, 'shield_imperial_crusader_shield_i00'),
  define('Imperial Crusader Helmet', 'Armor', 'None', 'Helmet', 'S', 83, 550, 'armor_helmet_i00'),
  define('Draconic Leather Armor', 'Armor', 'Light', 'Full Body', 'S', 249, 4950, 'armor_t89_ul_i00'),
  define('Draconic Leather Gloves', 'Armor', 'None', 'Gloves', 'S', 55, 540, 'armor_t89_g_i00'),
  define('Draconic Leather Boots', 'Armor', 'None', 'Boots', 'S', 55, 1110, 'armor_t89_b_i00'),
  define('Draconic Leather Helmet', 'Armor', 'None', 'Helmet', 'S', 83, 550, 'armor_leather_helmet_i00'),
  define('Major Arcana Robe', 'Armor', 'Robe', 'Full Body', 'S', 166, 2300, 'armor_t90_ul_i00'),
  define('Major Arcana Gloves', 'Armor', 'None', 'Gloves', 'S', 55, 540, 'armor_t90_g_i00'),
  define('Major Arcana Boots', 'Armor', 'None', 'Boots', 'S', 55, 1110, 'armor_t90_b_i00'),
  define('Major Arcana Circlet', 'Armor', 'None', 'Helmet', 'S', 83, 550, 'armor_leather_helmet_i00'),
  define('Coral Earring', 'Jewelry', 'None', 'Earring', 'No', 21, 150, 'accessary_coral_earing_i00'),
  define('Blue Coral Ring', 'Jewelry', 'None', 'Ring', 'No', 14, 150, 'accessary_blue_coral_ring_i00'),
  define('Blue Diamond Necklace', 'Jewelry', 'None', 'Necklace', 'No', 28, 150, 'accessary_blue_diamond_necklace_i00'),
  define("Omen Beast's Eye Earring", 'Jewelry', 'None', 'Earring', 'D', 36, 150, 'accessary_onyxbeastseye_earing_i00'),
  define('Mithril Ring', 'Jewelry', 'None', 'Ring', 'D', 24, 150, 'accessary_mithril_ring_i00'),
  define('Necklace of Darkness', 'Jewelry', 'None', 'Necklace', 'D', 48, 150, 'accessary_necklace_of_darkness_i00'),
  define('Necklace of Binding', 'Jewelry', 'None', 'Necklace', 'C', 64, 150, 'accessary_necklace_of_binding_i00'),
  define("Nassen's Earring", 'Jewelry', 'None', 'Earring', 'C', 48, 150, 'accessary_nassens_earing_i00'),
  define('Ring of Binding', 'Jewelry', 'None', 'Ring', 'C', 32, 150, 'accessary_ring_of_binding_i00'),
  define('Earring of Black Ore', 'Jewelry', 'None', 'Earring', 'B', 54, 150, 'accessary_earing_of_black_ore_i00'),
  define('Necklace of Black Ore', 'Jewelry', 'None', 'Necklace', 'B', 72, 150, 'accessary_necklace_of_black_ore_i00'),
  define('Ring of Queen Ant', 'Jewelry', 'None', 'Ring', 'B', 48, 150, 'accessory_ring_of_queen_ant_i00'),
  define('Earring of Orfen', 'Jewelry', 'None', 'Earring', 'A', 71, 150, 'accessory_earring_of_orfen_i00'),
  define('Ring of Core', 'Jewelry', 'None', 'Ring', 'A', 48, 150, 'accessory_ring_of_core_i00'),
  define("Frintezza's Necklace", 'Jewelry', 'None', 'Necklace', 'A', 95, 150, 'accessory_necklace_of_frintessa_i00'),
  define('Tateossian Earring', 'Jewelry', 'None', 'Earring', 'S', 71, 150, 'accessory_tateossian_earring_i00'),
  define('Tateossian Ring', 'Jewelry', 'None', 'Ring', 'S', 48, 150, 'accessory_tateossian_ring_i00'),
  define('Tateossian Necklace', 'Jewelry', 'None', 'Necklace', 'S', 95, 150, 'accessory_tateossian_necklace_i00'),
  define('Earring of Antharas', 'Jewelry', 'None', 'Earring', 'S', 71, 150, 'accessory_earring_of_antaras_i00'),
  define('Necklace of Valakas', 'Jewelry', 'None', 'Necklace', 'S', 95, 150, 'accessory_necklace_of_valakas_i00'),
  define('Ring of Baium', 'Jewelry', 'None', 'Ring', 'S', 48, 150, 'accessory_ring_of_baium_i00'),
  define("Zaken's Earring", 'Jewelry', 'None', 'Earring', 'S', 71, 150, 'accessory_earring_of_zaken_i00'),
]

const BY_SLUG = new Map(ITEMS.map((item) => [item.slug, item]))

export const findItem = (slug: string): Item | undefined => BY_SLUG.get(slug)
