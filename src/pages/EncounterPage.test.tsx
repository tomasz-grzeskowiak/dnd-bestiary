import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetMonsterCache } from '../lib/useMonsters.ts'
import { routes } from '../router.tsx'
import { makeMonster, mockDataset } from '../test/fixtures.ts'

const monsters = [
  makeMonster(), // goblin, 50 XP
  makeMonster({ slug: 'bugbear', name: 'Bugbear', challengeRating: 1, xp: 200 }),
  makeMonster({ slug: 'owlbear', name: 'Owlbear', challengeRating: 3, xp: 700 }),
]

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

const summary = () => within(screen.getByRole('region', { name: 'Difficulty' }))

beforeEach(() => {
  resetMonsterCache()
  localStorage.clear()
  vi.stubGlobal('fetch', vi.fn(mockDataset(monsters)))
})

afterEach(() => vi.unstubAllGlobals())

describe('EncounterPage', () => {
  it('starts with a default party and no monsters', async () => {
    renderAt('/encounter')
    expect(await screen.findByText(/no monsters yet/i)).toBeInTheDocument()
    expect(screen.getByText('4 characters')).toBeInTheDocument()
    expect(summary().getByText('Trivial')).toBeInTheDocument()
  })

  it('adds monsters from search and rates the encounter', async () => {
    const router = renderAt('/encounter')
    await screen.findByText(/no monsters yet/i)

    await userEvent.type(screen.getByRole('searchbox'), 'owl')
    await userEvent.click(screen.getByRole('button', { name: 'Add Owlbear' }))

    // 700 XP against four level-3 characters (medium 600, hard 900).
    expect(summary().getByText('Medium', { selector: 'p' })).toBeInTheDocument()
    expect(summary().getByText('175')).toBeInTheDocument() // XP per character
    expect(router.state.location.search).toBe('?party=4x3&m=owlbear')
  })

  it('restores an encounter from a shared link', async () => {
    renderAt('/encounter?party=4x3&m=goblin*4_bugbear')
    await screen.findByRole('link', { name: 'Goblin' })

    // 400 XP × 2 for five monsters = 800 adjusted XP → medium.
    expect(summary().getByText('×2')).toBeInTheDocument()
    expect(summary().getByText('800')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Number of Goblin' })).toHaveTextContent('4')
  })

  it('changes counts with the stepper and removes at zero', async () => {
    renderAt('/encounter?party=4x3&m=bugbear')
    const stepper = await screen.findByRole('group', { name: 'Number of Bugbear' })

    await userEvent.click(within(stepper).getByRole('button', { name: 'Increase' }))
    expect(stepper).toHaveTextContent('2')

    await userEvent.click(within(stepper).getByRole('button', { name: 'Decrease' }))
    await userEvent.click(within(stepper).getByRole('button', { name: 'Decrease' }))
    expect(screen.getByText(/no monsters yet/i)).toBeInTheDocument()
  })

  it('updates thresholds when the party changes', async () => {
    renderAt('/encounter?party=1x1')
    await screen.findByText('1 character')
    expect(summary().getByRole('table')).toHaveTextContent('Deadly100')

    await userEvent.click(screen.getByRole('button', { name: /add a group/i }))
    expect(screen.getByText('2 characters')).toBeInTheDocument()
    expect(summary().getByRole('table')).toHaveTextContent('Deadly200')
  })

  it('remembers the encounter and adds to it from a monster page', async () => {
    renderAt('/monsters/goblin')
    await userEvent.click(await screen.findByRole('button', { name: /add to encounter/i }))

    expect(await screen.findByRole('link', { name: 'Goblin' })).toBeInTheDocument()
    expect(localStorage.getItem('bestiary.encounter')).toBe('party=4x3&m=goblin')
  })
})
