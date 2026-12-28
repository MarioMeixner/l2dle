import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { Scoreboard } from '../src/components/Scoreboard'

const server = vi.fn<typeof fetch>()
const win = (name: string, guesses: number, hour: number) => ({ name, guesses, created_at: `2027-01-10T${hour}:00:00+00:00` })
const rows = (...names: string[]) => Response.json(names.map((name) => win(name, 2, 10)))
const methods = () => server.mock.calls.map(([, init]) => init?.method ?? 'GET')

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://scores.test')
  vi.stubEnv('VITE_SUPABASE_PUBLISHABLE_KEY', 'public-key')
  vi.stubGlobal('fetch', server.mockReset())
})
afterEach(() => {
  cleanup()
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

test('shows the players from the server, and sends a win before the new read', async () => {
  server.mockResolvedValueOnce(rows('Druhy'))
  const view = render(<Scoreboard mode="items" username="mdfk" win={null} />)
  expect(await screen.findByRole('cell', { name: 'Druhy' })).toBeTruthy()
  expect(String(server.mock.calls[0]![0])).toContain('https://scores.test/rest/v1/wins?')
  expect(String(server.mock.calls[0]![0])).toContain('mode=eq.items')

  server.mockResolvedValueOnce(new Response(null, { status: 201 })).mockResolvedValueOnce(rows('mdfk', 'Druhy'))
  view.rerender(<Scoreboard mode="items" username="mdfk" win={{ guesses: 2 }} />)
  expect(await screen.findByRole('cell', { name: 'mdfk' })).toBeTruthy()
  expect(methods()).toEqual(['GET', 'POST', 'GET'])
  expect(JSON.parse(server.mock.calls[1]![1]!.body as string)).toEqual({ mode: 'items', name: 'mdfk', guesses: 2 })
})

test('a failed win can be sent again, and a win that the server already has is not an error', async () => {
  server.mockRejectedValueOnce(new TypeError('offline'))
  render(<Scoreboard mode="music" username="mdfk" win={{ guesses: 1 }} />)
  expect(await screen.findByRole('alert')).toBeTruthy()

  server.mockResolvedValueOnce(new Response(null, { status: 409 })).mockResolvedValueOnce(rows('mdfk'))
  await userEvent.click(screen.getByRole('button', { name: 'Skúsiť znova' }))
  expect(await screen.findByRole('cell', { name: 'mdfk' })).toBeTruthy()
  expect(screen.queryByRole('alert')).toBeNull()
  expect(methods()).toEqual(['POST', 'POST', 'GET'])
})

test('shows the last number of guesses of each player, not the smallest', async () => {
  // The server sends the newest win first.
  server.mockResolvedValueOnce(Response.json([win('Juro', 3, 16), win('henky', 2, 15), win('juro', 1, 14)]))
  render(<Scoreboard mode="classes" username="mdfk" win={null} />)
  await screen.findByRole('table')
  const cells = screen.getAllByRole('cell').map((cell) => cell.textContent)
  expect(cells).toEqual(['1.', 'henky', '2', '1', '2.', 'Juro', '3', '2'])
})
