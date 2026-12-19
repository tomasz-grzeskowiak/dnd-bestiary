import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetMonsterCache } from '../lib/useMonsters.ts'
import { routes } from '../router.tsx'
import { makeMonster, mockDataset } from '../test/fixtures.ts'

const lich = makeMonster({
  slug: 'lich',
  name: 'Lich',
  size: 'Medium',
  type: 'undead',
  subtype: undefined,
  alignment: 'any evil alignment',
  armorClass: 17,
  armorNote: 'natural armor',
  hitPoints: 135,
  hitDice: '18d8+54',
  speed: { walk: '30 ft.' },
  abilities: { str: 11, dex: 16, con: 16, int: 20, wis: 14, cha: 16 },
  savingThrows: [{ name: 'CON', bonus: 10 }],
  damageResistances: ['cold', 'lightning', 'necrotic'],
  conditionImmunities: ['Charmed', 'Frightened'],
  senses: { truesight: '120 ft.', 'passive perception': '19' },
  languages: '',
  challengeRating: 21,
  xp: 33000,
  proficiencyBonus: 7,
  traits: [
    {
      name: 'Spellcasting',
      desc: 'The lich casts spells:\n\n- Cantrips (at will): mage hand\n- 9th level (1 slot): power word kill',
    },
  ],
  actions: [{ name: 'Paralyzing Touch', desc: 'Melee Spell Attack: +12 to hit.' }],
  legendaryActions: [{ name: 'Cantrip', desc: 'The lich casts a cantrip.' }],
})

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

beforeEach(() => {
  resetMonsterCache()
  vi.stubGlobal('fetch', vi.fn(mockDataset([makeMonster(), lich])))
})

afterEach(() => vi.unstubAllGlobals())

describe('MonsterPage', () => {
  it('renders the stat block', async () => {
    renderAt('/monsters/lich')

    expect(await screen.findByRole('heading', { level: 1, name: 'Lich' })).toBeInTheDocument()
    expect(screen.getByText('Medium undead, any evil alignment')).toBeInTheDocument()
    expect(screen.getByText('17 (natural armor)')).toBeInTheDocument()
    expect(screen.getByText('135 (18d8 + 54)')).toBeInTheDocument()
    expect(screen.getByText('20 (+5)')).toBeInTheDocument()
    expect(screen.getByText('CON +10')).toBeInTheDocument()
    expect(screen.getByText('charmed, frightened')).toBeInTheDocument()
    expect(screen.getByText('truesight 120 ft., passive Perception 19')).toBeInTheDocument()
    expect(screen.getByText('21 (33,000 XP)')).toBeInTheDocument()
    expect(screen.getByText('—')).toBeInTheDocument() // no languages
  })

  it('shows only the sections the monster has', async () => {
    renderAt('/monsters/lich')
    await screen.findByRole('heading', { level: 1, name: 'Lich' })

    expect(screen.getByRole('heading', { name: 'Actions' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Legendary Actions' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Reactions' })).not.toBeInTheDocument()
    expect(screen.queryByText('Damage Immunities')).not.toBeInTheDocument()
  })

  it('renders spell lists as bullet points', async () => {
    renderAt('/monsters/lich')
    expect(await screen.findByText('9th level (1 slot): power word kill')).toBeInTheDocument()
    expect(screen.getByText('9th level (1 slot): power word kill').tagName).toBe('LI')
  })

  it('handles an unknown monster', async () => {
    renderAt('/monsters/beholder')
    expect(await screen.findByRole('heading', { name: /unknown monster/i })).toBeInTheDocument()
  })

  it('links to similar monsters and keeps the list filters', async () => {
    const router = renderAt('/?type=undead')
    await userEvent.click(await screen.findByRole('link', { name: /lich/i }))

    const similar = within(await screen.findByRole('region', { name: 'Similar monsters' }))
    await userEvent.click(similar.getByRole('link', { name: /goblin/i }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Goblin' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: /all monsters/i }))
    expect(router.state.location.search).toBe('?type=undead')
  })

  it('goes back to the list with the same filters', async () => {
    const router = renderAt('/?type=undead')
    await userEvent.click(await screen.findByRole('link', { name: /lich/i }))
    await screen.findByRole('heading', { level: 1, name: 'Lich' })

    await userEvent.click(screen.getByRole('link', { name: /all monsters/i }))
    expect(router.state.location.search).toBe('?type=undead')
    expect(await screen.findByText('1 of 2 monsters')).toBeInTheDocument()
  })
})
