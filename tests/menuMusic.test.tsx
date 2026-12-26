import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { App } from '../src/App'
import { saveUsername } from '../src/game/storage'

let blocked = false
let paused = true
const play = vi.fn(function (this: HTMLMediaElement) {
  if (blocked) return Promise.reject(new DOMException('blocked', 'NotAllowedError'))
  paused = false
  this.dispatchEvent(new Event('play'))
  return Promise.resolve()
})

beforeEach(() => {
  localStorage.clear()
  saveUsername(null)
  blocked = false
  paused = true
  play.mockClear()
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play)
  vi.spyOn(HTMLMediaElement.prototype, 'paused', 'get').mockImplementation(() => paused)
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (this: HTMLMediaElement) {
    paused = true
    this.dispatchEvent(new Event('pause'))
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const audio = () => document.querySelector('audio')

test('the same music continues from the login to the server list, and stops in the game', async () => {
  const user = userEvent.setup()
  render(<App />)
  const element = audio()
  expect(element!.src).toContain('dion')
  await user.type(screen.getByRole('textbox', { name: 'ID' }), 'mdfk{Enter}')
  expect(screen.getByRole('radiogroup')).toBeTruthy()
  expect(audio()).toBe(element)
  expect(play).toHaveBeenCalledTimes(1)
  await user.click(screen.getByRole('button', { name: 'OK' }))
  expect(audio()).toBeNull()
  expect(paused).toBe(true)
})

test('if the browser blocks the sound, the first gesture starts it', async () => {
  blocked = true
  const user = userEvent.setup()
  render(<App />)
  expect(paused).toBe(true)
  blocked = false
  await user.click(screen.getByRole('textbox', { name: 'ID' }))
  expect(paused).toBe(false)
})

test('the button also starts blocked music, and the off setting survives a reload', async () => {
  blocked = true
  const user = userEvent.setup()
  render(<App />)
  blocked = false
  await user.click(screen.getByRole('button', { name: 'Zapnúť hudbu' }))
  expect(paused).toBe(false)
  await user.click(screen.getByRole('button', { name: 'Vypnúť hudbu' }))
  expect(paused).toBe(true)

  cleanup()
  play.mockClear()
  render(<App />)
  await user.click(screen.getByRole('textbox', { name: 'ID' }))
  expect(play).not.toHaveBeenCalled()
  await user.click(screen.getByRole('button', { name: 'Zapnúť hudbu' }))
  expect(paused).toBe(false)
})
