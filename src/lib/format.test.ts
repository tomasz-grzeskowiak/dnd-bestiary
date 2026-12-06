import { describe, expect, it } from 'vitest'
import { capitalize, crTier, formatCr, formatType } from './format.ts'

describe('formatCr', () => {
  it.each([
    [0, '0'],
    [0.125, '1/8'],
    [0.25, '1/4'],
    [0.5, '1/2'],
    [17, '17'],
  ])('formats %s as %s', (cr, expected) => {
    expect(formatCr(cr)).toBe(expected)
  })
})

describe('formatType', () => {
  it('adds the subtype in brackets', () => {
    expect(formatType('humanoid', 'goblinoid')).toBe('Humanoid (goblinoid)')
  })

  it('capitalises only the first letter', () => {
    expect(capitalize('swarm of Tiny beasts')).toBe('Swarm of tiny beasts')
  })
})

describe('crTier', () => {
  it.each([
    [0.5, 'trivial'],
    [1, 'low'],
    [4, 'low'],
    [10, 'mid'],
    [16, 'high'],
    [30, 'epic'],
  ])('puts CR %s in the %s tier', (cr, tier) => {
    expect(crTier(cr)).toBe(tier)
  })
})
