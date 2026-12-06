import { describe, expect, it } from 'vitest'
import { makeMonster } from '../test/fixtures.ts'
import {
  abilityModifier,
  formatAbility,
  formatArmor,
  formatBonus,
  formatChallenge,
  formatHitPoints,
  formatSenses,
  formatSpeed,
  parseDescription,
} from './statblock.ts'

describe('ability scores', () => {
  it.each([
    [1, -5],
    [8, -1],
    [9, -1],
    [10, 0],
    [11, 0],
    [12, 1],
    [30, 10],
  ])('score %s has modifier %s', (score, mod) => {
    expect(abilityModifier(score)).toBe(mod)
  })

  it('prints modifiers with a sign', () => {
    expect(formatBonus(3)).toBe('+3')
    expect(formatBonus(0)).toBe('+0')
    expect(formatBonus(-1)).toBe('−1')
    expect(formatAbility(8)).toBe('8 (−1)')
  })
})

describe('stat block lines', () => {
  it('lists walking speed first without a label', () => {
    expect(formatSpeed({ fly: '60 ft. (hover)', walk: '30 ft.', swim: '40 ft.' })).toBe(
      '30 ft., fly 60 ft. (hover), swim 40 ft.',
    )
    expect(formatSpeed({ fly: '50 ft.' })).toBe('fly 50 ft.')
  })

  it('puts passive Perception last', () => {
    expect(formatSenses({ 'passive perception': '9', darkvision: '60 ft.' })).toBe(
      'darkvision 60 ft., passive Perception 9',
    )
  })

  it('formats armor, hit points and challenge', () => {
    const goblin = makeMonster({ hitDice: '2d6+2', xp: 1100 })
    expect(formatArmor(goblin)).toBe('15 (leather armor, shield)')
    expect(formatArmor(makeMonster({ armorNote: undefined }))).toBe('15')
    expect(formatHitPoints(goblin)).toBe('7 (2d6 + 2)')
    expect(formatChallenge(goblin)).toBe('1/4 (1,100 XP)')
  })
})

describe('parseDescription', () => {
  it('splits paragraphs and groups bullet lines into one list', () => {
    expect(
      parseDescription('Casts spells:\n\n- Cantrips: light\n- 1st level: shield\n\nAfter.'),
    ).toEqual([
      { kind: 'paragraph', text: 'Casts spells:' },
      { kind: 'list', items: ['Cantrips: light', '1st level: shield'] },
      { kind: 'paragraph', text: 'After.' },
    ])
  })
})
