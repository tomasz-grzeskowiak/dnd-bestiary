import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockDataset } from './test/fixtures.ts'
import { routes } from './router.tsx'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(mockDataset()))
})

describe('routing', () => {
  it('shows the monster list on the home page', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Monsters' })).toBeInTheDocument()
  })

  it('shows the fan-content disclaimer on every page', () => {
    renderAt('/about')
    expect(
      screen.getByText(/not approved or endorsed by wizards of the coast/i),
    ).toBeInTheDocument()
  })

  it('shows a not-found page for unknown routes', () => {
    renderAt('/does-not-exist')
    expect(screen.getByRole('heading', { name: /nothing lurks here/i })).toBeInTheDocument()
  })
})
