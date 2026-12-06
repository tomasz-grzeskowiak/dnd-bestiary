import { describe, expect, it } from 'vitest'
import { MONSTERS } from '../test/fixtures.ts'
import {
  DEFAULT_FILTERS,
  availableTypes,
  filterMonsters,
  normaliseText,
  parseFilters,
  toSearchParams,
  type Filters,
} from './filters.ts'

const names = (filters: Partial<Filters>) =>
  filterMonsters(MONSTERS, { ...DEFAULT_FILTERS, ...filters }).map((m) => m.name)

describe('filterMonsters', () => {
  it('returns everything sorted by name by default', () => {
    expect(names({})).toEqual(['Adult Red Dragon', 'Goblin', 'Owlbear', 'Young Red Dragon'])
  })

  it('matches every search word, in any order and case', () => {
    expect(names({ q: 'dragon RED young' })).toEqual(['Young Red Dragon'])
    expect(names({ q: '  owl ' })).toEqual(['Owlbear'])
  })

  it('filters by type and size', () => {
    expect(names({ type: 'dragon' })).toEqual(['Adult Red Dragon', 'Young Red Dragon'])
    expect(names({ type: 'dragon', size: 'Large' })).toEqual(['Young Red Dragon'])
  })

  it('filters by an inclusive CR range', () => {
    expect(names({ crMin: 3, crMax: 10 })).toEqual(['Owlbear', 'Young Red Dragon'])
    expect(names({ crMax: 0.25 })).toEqual(['Goblin'])
  })

  it('sorts by CR and hit points', () => {
    expect(names({ sort: 'cr-desc' })[0]).toBe('Adult Red Dragon')
    expect(names({ sort: 'cr-asc' })[0]).toBe('Goblin')
    expect(names({ sort: 'hp-desc' })).toEqual([
      'Adult Red Dragon',
      'Young Red Dragon',
      'Owlbear',
      'Goblin',
    ])
  })

  it('does not mutate the input array', () => {
    const before = MONSTERS.map((m) => m.slug)
    filterMonsters(MONSTERS, { ...DEFAULT_FILTERS, sort: 'hp-desc' })
    expect(MONSTERS.map((m) => m.slug)).toEqual(before)
  })
})

describe('URL round trip', () => {
  it('keeps every filter', () => {
    const filters: Filters = {
      q: 'red',
      type: 'dragon',
      size: 'Huge',
      crMin: 0.5,
      crMax: 20,
      sort: 'cr-desc',
    }
    expect(parseFilters(toSearchParams(filters))).toEqual(filters)
  })

  it('leaves defaults out of the URL', () => {
    expect(toSearchParams(DEFAULT_FILTERS).toString()).toBe('')
  })

  it('ignores invalid values', () => {
    const parsed = parseFilters(new URLSearchParams('size=Colossal&crMin=0.3&sort=random'))
    expect(parsed).toEqual(DEFAULT_FILTERS)
  })
})

describe('helpers', () => {
  it('strips accents and case', () => {
    expect(normaliseText('  Ébène ')).toBe('ebene')
  })

  it('lists the creature types present, sorted', () => {
    expect(availableTypes(MONSTERS)).toEqual(['dragon', 'humanoid', 'monstrosity'])
  })
})
