import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { SkillGame } from '../src/components/SkillGame'
import { CLASSES, findClass, getClass } from '../src/data/classes'
import { findSkill, SKILLS } from '../src/data/skills'
import { DAY_MS, utcDay } from '../src/game/puzzle'
import { SKILL_SOURCE } from '../src/game/skills'
import { loadGame, newGame } from '../src/game/storage'

const ICONS = Object.keys(import.meta.glob('../public/images/skills/*.png'))
const NOON = Date.UTC(2027, 0, 10, 12)

beforeEach(() => {
  localStorage.clear()
  vi.useFakeTimers({ now: NOON, shouldAdvanceTime: true })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name: new RegExp(`^${name}`) })

test('each skill is different, has a known class and has an icon', () => {
  expect(SKILLS).toHaveLength(214)
  expect(new Set(SKILLS.map((s) => s.slug)).size).toBe(SKILLS.length)
  expect(new Set(SKILLS.map((s) => s.icon)).size).toBe(SKILLS.length)
  expect(SKILLS.filter((s) => !findClass(s.classSlug))).toEqual([])
  expect(ICONS.sort()).toEqual(SKILLS.map((s) => `../public/images/skills/${s.icon}.png`).sort())
})

test('skills of more than one class are not in the quiz', () => {
  for (const slug of ['might', 'shield', 'war-cry', 'dash', 'heal']) expect(findSkill(slug)).toBeUndefined()
})

test('wrong guess without hints, reload, win and next skill', async () => {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const skill = findSkill(newGame(SKILL_SOURCE).answer)!
  const answer = getClass(skill.classSlug)
  const wrong = CLASSES.find((c) => c.slug !== answer.slug)!
  const onWin = vi.fn()
  const view = render(<SkillGame onWin={onWin} />)
  expect(screen.getByText(skill.name)).toBeTruthy()
  expect(screen.getAllByRole('button')).toHaveLength(CLASSES.length)

  await user.click(button(wrong.name))
  expect(screen.getByRole('status').textContent).toBe(`${wrong.name}: nesprávna classa. Skús to znova.`)
  expect(onWin).not.toHaveBeenCalled()

  view.unmount()
  render(<SkillGame onWin={onWin} />)
  expect(button(wrong.name).disabled).toBe(true)
  await user.click(button(answer.name))
  expect(screen.getByRole('heading', { name: answer.name })).toBe(document.activeElement)
  expect(screen.getByText('uhádnuté na 2. pokus')).toBeTruthy()
  expect(onWin).toHaveBeenCalledExactlyOnceWith(2)

  vi.setSystemTime(NOON + DAY_MS)
  await act(() => vi.advanceTimersByTimeAsync(1000))
  await user.click(screen.getByRole('button', { name: 'Hrať ďalší skill' }))
  expect(loadGame(SKILL_SOURCE)).toEqual(newGame(SKILL_SOURCE, utcDay(NOON) + 1))
  expect(button(wrong.name).disabled).toBe(false)
})
