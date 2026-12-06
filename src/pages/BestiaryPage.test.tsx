import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetMonsterCache } from '../lib/useMonsters.ts'
import { routes } from '../router.tsx'
import { mockDataset } from '../test/fixtures.ts'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

beforeEach(() => {
  resetMonsterCache()
  vi.stubGlobal('fetch', vi.fn(mockDataset()))
})

afterEach(() => vi.unstubAllGlobals())

describe('BestiaryPage', () => {
  it('lists all monsters once the data has loaded', async () => {
    renderAt('/')
    expect(screen.getByText(/loading the bestiary/i)).toBeInTheDocument()
    expect(await screen.findByText('4 monsters')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
  })

  it('filters as you type and writes the search to the URL', async () => {
    const router = renderAt('/')
    await screen.findByText('4 monsters')

    await userEvent.type(screen.getByRole('searchbox'), 'red')

    expect(screen.getByText('2 of 4 monsters')).toBeInTheDocument()
    expect(router.state.location.search).toBe('?q=red')
  })

  it('restores filters from the URL', async () => {
    renderAt('/?type=dragon&sort=cr-desc')
    await screen.findByText('2 of 4 monsters')

    const cards = screen.getAllByRole('link', { name: /dragon/i })
    expect(within(cards[0]).getByText('Adult Red Dragon')).toBeInTheDocument()
    expect(screen.getByRole('combobox', { name: 'Type' })).toHaveValue('dragon')
  })

  it('clears all filters', async () => {
    renderAt('/?q=zzz')
    expect(await screen.findByText(/no monster matches/i)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /clear filters/i }))
    expect(screen.getByText('4 monsters')).toBeInTheDocument()
  })

  it('offers a retry when the data fails to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(new Response('', { status: 500 }))
        .mockImplementation(mockDataset()),
    )
    renderAt('/')

    await userEvent.click(await screen.findByRole('button', { name: /try again/i }))
    expect(await screen.findByText('4 monsters')).toBeInTheDocument()
  })
})
