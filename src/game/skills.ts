import { findClass } from '../data/classes'
import { findSkill, SKILLS } from '../data/skills'
import type { DailySource } from './storage'

/** The answer is a skill slug, but the guesses are class slugs. */
export const SKILL_SOURCE: DailySource = {
  storageKey: 'l2dle:skills',
  slugs: SKILLS.map(({ slug }) => slug),
  find: findClass,
}

export const isSkillClass = (classSlug: string, skillSlug: string): boolean =>
  findSkill(skillSlug)?.classSlug === classSlug
