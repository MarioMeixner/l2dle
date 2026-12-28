import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'
import { CLASS_GAME, ITEM_GAME } from '../src/catalogs'
import { getClass } from '../src/data/classes'
import { findTown } from '../src/data/towns'
import { musicSource } from '../src/game/music'
import { findSkill } from '../src/data/skills'
import { SKILL_SOURCE } from '../src/game/skills'
import { loadScores } from '../src/game/scores'
import { getEntry } from '../src/game/catalog'
import { DAY_MS, puzzleNumber, utcDay } from '../src/game/puzzle'
import { loadGame, loadPractice, loadStats, loadUsername, newGame, saveGame, savePractice, saveUsername } from '../src/game/storage'

const NOON = Date.UTC(2027, 0, 10, 12)
const PUZZLE = puzzleNumber(utcDay(NOON))
const answer = getClass(newGame(CLASS_GAME, utcDay(NOON)).answer)
const wrong = getClass(answer.slug === 'gladiator' ? 'tyrant' : 'gladiator')

beforeEach(() => {
  localStorage.clear()
  saveUsername('mdfk')
  vi.useFakeTimers({ now: NOON, shouldAdvanceTime: true })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const setup = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
const input = () => screen.getByRole('combobox')
/** Selects a mode in the server list. */
async function start(user: ReturnType<typeof setup>, mode = 'Classy') {
  await user.click(screen.getByRole('radio', { name: mode }))
  await user.click(screen.getByRole('button', { name: 'OK' }))
}
const wait = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms))
/** Moves the clock to the next day. The countdown then reads the new time. */
async function nextDay() {
  vi.setSystemTime(Math.ceil((Date.now() + 1) / DAY_MS) * DAY_MS)
  await wait(1000)
}

test('main game: keyboard guess, win, streak and reload', async () => {
  const user = setup()
  const view = render(<App />)
  await start(user)

  await user.type(input(), `${wrong.name}{Enter}`)
  expect(within(screen.getByRole('region', { name: 'Tvoje tipy' })).getAllByRole('listitem')).toHaveLength(1)
  await user.type(input(), wrong.name)
  expect(screen.getByText(/Žiadna zostávajúca/)).toBeTruthy()
  await user.clear(input())

  view.unmount()
  render(<App />)
  await start(user)
  expect(loadGame(CLASS_GAME).guesses).toEqual([wrong.slug])
  expect(screen.getByRole('region', { name: 'Tvoje tipy' })).toBeTruthy()

  await user.type(input(), `${answer.name}{Enter}`)
  expect(loadStats(CLASS_GAME)).toMatchObject({ solved: 1, streak: 1, totalGuesses: 2 })
  await wait(3000)
  expect(screen.getByRole('heading', { name: answer.name })).toBeTruthy()
  expect(screen.getByText('uhádnuté na 2. pokus')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Zdieľať výsledok' }))
  const text = await navigator.clipboard.readText()
  expect(text).toContain('🟩🟩🟩🟩🟩🟩')
  expect(text).not.toContain(answer.name)

  cleanup()
  render(<App />)
  await start(user)
  expect(screen.getByText('uhádnuté na 2. pokus')).toBeTruthy()
  expect(loadStats(CLASS_GAME).solved).toBe(1)
})

test('arrow keys select an option and Escape closes the list', async () => {
  const user = setup()
  render(<App />)
  await start(user)
  await user.click(input())
  await user.keyboard('{ArrowDown}{ArrowDown}{ArrowUp}')
  expect(screen.getByRole('option', { selected: true }).textContent).toContain('Bishop')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('listbox')).toBeNull()
})

test('practice win does not change the stats or the main game', async () => {
  const user = setup()
  render(<App />)
  await start(user, 'Tréning')
  const target = getClass(loadPractice(CLASS_GAME)!.answer)
  await user.type(input(), `${target.name}{Enter}`)
  await wait(3000)
  expect(screen.getByText('uhádnuté na 1. pokus')).toBeTruthy()
  expect(loadStats(CLASS_GAME).solved).toBe(0)
  expect(loadGame(CLASS_GAME)).toEqual({ puzzle: PUZZLE, answer: answer.slug, guesses: [] })
  expect(screen.queryByRole('button', { name: 'Hrať ďalšiu classu' })).toBeNull()
  await nextDay()
  await user.click(screen.getByRole('button', { name: 'Hrať ďalšiu classu' }))
  expect(loadPractice(CLASS_GAME)!.answer).not.toBe(target.slug)
  expect(input()).toBeTruthy()
})

test('one win on each day, also after a reload', async () => {
  const user = setup()
  render(<App />)
  await start(user)
  for (const puzzle of [PUZZLE, PUZZLE + 1, PUZZLE + 2]) {
    expect(screen.getByText(`Hádanka #${puzzle}`)).toBeTruthy()
    await user.type(input(), `${getClass(loadGame(CLASS_GAME).answer).name}{Enter}`)
    await wait(3000)
    expect(screen.getByRole('timer').textContent).toMatch(/^Ďalšia hádanka za (11|23):59:\d\d$/)
    cleanup()
    render(<App />)
    await start(user)
    expect(screen.queryByRole('button', { name: 'Hrať ďalšiu classu' })).toBeNull()
    await nextDay()
    await user.click(screen.getByRole('button', { name: 'Hrať ďalšiu classu' }))
  }
  expect(loadGame(CLASS_GAME)).toMatchObject({ puzzle: PUZZLE + 3, guesses: [] })
  expect(loadStats(CLASS_GAME)).toMatchObject({ solved: 3, streak: 3, totalGuesses: 3 })
})

test('items: a guess, a win and separate stats', async () => {
  const user = setup()
  render(<App />)
  await start(user, 'Itemy')
  const target = getEntry(ITEM_GAME, loadGame(ITEM_GAME).answer)
  const other = ITEM_GAME.entries.find((item) => item.category !== target.category)!
  await user.type(input(), target.name)
  const option = screen.getAllByRole('option').find((o) => o.textContent!.endsWith(target.name))!
  expect(within(option).getByRole('img', { name: `Grade ${target.grade}` })).toBeTruthy()
  await user.clear(input())
  await user.type(input(), `${other.name}{Enter}`)
  await user.type(input(), `${target.name}{Enter}`)
  await wait(3000)
  expect(screen.getByRole('heading', { name: target.name })).toBeTruthy()
  expect(loadStats(ITEM_GAME)).toMatchObject({ solved: 1, totalGuesses: 2 })
  expect(loadStats(CLASS_GAME).solved).toBe(0)
  await nextDay()
  await user.click(screen.getByRole('button', { name: 'Hrať ďalší item' }))
  expect(loadGame(ITEM_GAME)).toMatchObject({ puzzle: PUZZLE + 1, guesses: [] })
})

test('login: the name is necessary, stays after a reload, and logout keeps the progress', async () => {
  saveUsername(null)
  const user = setup()
  const view = render(<App />)
  const field = screen.getByRole('textbox', { name: 'ID' })
  await user.type(field, '   {Enter}')
  expect(loadUsername()).toBeNull()
  expect(screen.queryByRole('combobox')).toBeNull()

  await user.type(field, 'Tester {Enter}')
  expect(loadUsername()).toBe('Tester')
  await start(user)
  await user.type(input(), `${wrong.name}{Enter}`)

  view.unmount()
  render(<App />)
  await start(user)
  expect(screen.getByText('Tester')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Odhlásiť sa' }))
  expect(loadUsername()).toBeNull()
  await user.type(screen.getByRole('textbox', { name: 'ID' }), 'Druhy{Enter}')
  await start(user)
  expect(screen.queryByRole('region', { name: 'Tvoje tipy' })).toBeNull()

  await user.click(screen.getByRole('button', { name: 'Odhlásiť sa' }))
  await user.type(screen.getByRole('textbox', { name: 'ID' }), 'tester{Enter}')
  await start(user)
  expect(screen.getByRole('region', { name: 'Tvoje tipy' })).toBeTruthy()
  expect(loadGame(CLASS_GAME).guesses).toEqual([wrong.slug])
})

test('server list: decoration does nothing, Enter starts the mode, Cancel opens the login page', async () => {
  const user = setup()
  render(<App />)
  for (const name of ['Quality', 'Server Concepts', 'Server Number', 'Server Status']) {
    await user.click(screen.getByRole('button', { name }))
    expect(screen.getAllByRole('radio')).toHaveLength(5)
  }

  await user.click(screen.getByRole('radio', { name: 'Itemy' }))
  await user.keyboard('{Enter}')
  expect(screen.getByText(ITEM_GAME.text.intro)).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Výber módu' }))
  expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Itemy' }).checked).toBe(true)
  await user.click(screen.getByRole('button', { name: 'Cancel' }))
  expect(screen.getByRole('textbox', { name: 'ID' })).toBeTruthy()
  expect(loadUsername()).toBeNull()
})

test('all players get the same puzzle, and a new day replaces a puzzle that is not solved', async () => {
  const user = setup()
  render(<App />)
  await start(user)
  await user.type(input(), `${wrong.name}{Enter}`)
  await user.click(screen.getByRole('button', { name: 'Odhlásiť sa' }))
  await user.type(screen.getByRole('textbox', { name: 'ID' }), 'Druhy{Enter}')
  await start(user)
  expect(loadGame(CLASS_GAME)).toEqual({ puzzle: PUZZLE, answer: answer.slug, guesses: [] })
  await user.type(input(), `${wrong.name}{Enter}`)
  expect(screen.getByRole('region', { name: 'Tvoje tipy' })).toBeTruthy()

  const next = newGame(CLASS_GAME, utcDay(NOON) + 1)
  await nextDay()
  expect(screen.getByText(`Hádanka #${PUZZLE + 1}`)).toBeTruthy()
  expect(screen.queryByRole('region', { name: 'Tvoje tipy' })).toBeNull()
  expect(loadGame(CLASS_GAME)).toEqual(next)

  // The first player also has a game from the previous day.
  await user.click(screen.getByRole('button', { name: 'Odhlásiť sa' }))
  await user.type(screen.getByRole('textbox', { name: 'ID' }), 'mdfk{Enter}')
  await start(user)
  expect(loadGame(CLASS_GAME)).toEqual(next)
})

test('after a win, the button opens the next mode that is not solved today', async () => {
  const user = setup()
  const nextMode = () => screen.queryByRole('button', { name: /^Ďalší mód/ })
  // The items have a win from the previous day, so their new puzzle is not solved.
  const old = newGame(ITEM_GAME, utcDay(NOON) - 1)
  saveGame(ITEM_GAME, { ...old, guesses: [old.answer], day: utcDay(NOON) - 1 })
  render(<App />)
  await start(user)
  expect(nextMode()).toBeNull()
  await user.type(input(), `${answer.name}{Enter}`)
  await wait(3000)
  const share = screen.getByRole('button', { name: 'Zdieľať výsledok' })
  expect(nextMode()!.textContent).toBe('Ďalší mód: Itemy')
  expect(share.compareDocumentPosition(nextMode()!)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)

  await user.click(nextMode()!)
  expect(loadGame(ITEM_GAME)).toEqual(newGame(ITEM_GAME))
  expect(loadScores('items')).toEqual([])
  await user.type(input(), `${getEntry(ITEM_GAME, loadGame(ITEM_GAME).answer).name}{Enter}`)
  await wait(3000)
  await user.click(screen.getByRole('button', { name: 'Ďalší mód: Hudba' }))
  await user.click(screen.getByRole('button', { name: findTown(loadGame(musicSource()).answer)!.name }))
  await user.click(screen.getByRole('button', { name: 'Ďalší mód: Skilly' }))
  const skill = findSkill(loadGame(SKILL_SOURCE).answer)!
  await user.click(screen.getByRole('button', { name: getClass(skill.classSlug).name }))
  expect(screen.getByRole('timer')).toBeTruthy()
  expect(loadScores('skills')).toMatchObject([{ name: 'mdfk', best: 1 }])
  expect(nextMode()).toBeNull()

  await nextDay()
  expect(nextMode()!.textContent).toBe('Ďalší mód: Classy')
})

test('a refresh gives a new puzzle on the same day, also after a win', async () => {
  const user = setup()
  // A win from the version before the refresh: the previous puzzle, but the same UTC day.
  const day = utcDay(NOON)
  const old = newGame(CLASS_GAME, day - 1)
  saveGame(CLASS_GAME, { ...old, guesses: [old.answer], day })
  savePractice(CLASS_GAME, { answer: wrong.slug, guesses: [wrong.slug], day })
  render(<App />)
  await start(user)
  await user.click(screen.getByRole('button', { name: 'Hrať ďalšiu classu' }))
  expect(loadGame(CLASS_GAME)).toEqual({ puzzle: PUZZLE, answer: answer.slug, guesses: [] })
  expect(answer.slug).not.toBe(old.answer)
  await user.type(input(), `${answer.name}{Enter}`)
  await wait(3000)
  expect(screen.getByRole('timer')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Výber módu' }))
  await start(user, 'Tréning')
  expect(screen.getByRole('button', { name: 'Hrať ďalšiu classu' })).toBeTruthy()
})
