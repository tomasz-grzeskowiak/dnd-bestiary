import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PARTY,
  addMonster,
  encounterMultiplier,
  evaluateEncounter,
  parseMonsters,
  parseParty,
  partyThresholds,
  rateDifficulty,
  serializeMonsters,
  serializeParty,
  setMonsterCount,
} from './encounter.ts'

describe('partyThresholds', () => {
  it('adds up thresholds for every character', () => {
    expect(partyThresholds([{ count: 4, level: 1 }])).toEqual({
      easy: 100,
      medium: 200,
      hard: 300,
      deadly: 400,
    })
  })

  it('handles mixed levels', () => {
    expect(
      partyThresholds([
        { count: 3, level: 3 },
        { count: 1, level: 2 },
      ]),
    ).toEqual({ easy: 275, medium: 550, hard: 825, deadly: 1400 })
  })
})

describe('encounterMultiplier', () => {
  it.each([
    [1, 1],
    [2, 1.5],
    [3, 2],
    [6, 2],
    [7, 2.5],
    [10, 2.5],
    [11, 3],
    [14, 3],
    [15, 4],
    [40, 4],
  ])('%s monsters against four characters → ×%s', (monsters, multiplier) => {
    expect(encounterMultiplier(monsters, 4)).toBe(multiplier)
  })

  it('uses the next higher multiplier for parties of one or two', () => {
    expect(encounterMultiplier(1, 2)).toBe(1.5)
    expect(encounterMultiplier(15, 1)).toBe(5)
  })

  it('uses the next lower multiplier for parties of six or more', () => {
    expect(encounterMultiplier(1, 6)).toBe(0.5)
    expect(encounterMultiplier(3, 8)).toBe(1.5)
  })
})

describe('evaluateEncounter', () => {
  const party = [{ count: 4, level: 3 }] // easy 300, medium 600, hard 900, deadly 1600

  it('rates an empty encounter as trivial', () => {
    const result = evaluateEncounter(party, [])
    expect(result).toMatchObject({ monsterCount: 0, totalXp: 0, adjustedXp: 0 })
    expect(result.difficulty).toBe('trivial')
  })

  it('applies the multiplier but splits the raw XP', () => {
    // Four goblins (50 XP) and a bugbear (200 XP): 400 XP, five monsters → ×2.
    const result = evaluateEncounter(party, [
      { xp: 50, count: 4 },
      { xp: 200, count: 1 },
    ])
    expect(result).toMatchObject({
      monsterCount: 5,
      totalXp: 400,
      multiplier: 2,
      adjustedXp: 800,
      xpPerCharacter: 100,
      difficulty: 'medium',
    })
  })

  it('rates a single owlbear (700 XP) as medium for four level-3 characters', () => {
    expect(evaluateEncounter(party, [{ xp: 700, count: 1 }]).difficulty).toBe('medium')
  })
})

describe('rateDifficulty', () => {
  const t = { easy: 100, medium: 200, hard: 300, deadly: 400 }
  it.each([
    [99, 'trivial'],
    [100, 'easy'],
    [200, 'medium'],
    [399, 'hard'],
    [400, 'deadly'],
  ])('%s XP is %s', (xp, difficulty) => {
    expect(rateDifficulty(xp, t)).toBe(difficulty)
  })
})

describe('URL format', () => {
  it('round-trips the party', () => {
    const party = [
      { count: 4, level: 3 },
      { count: 1, level: 5 },
    ]
    expect(serializeParty(party)).toBe('4x3_1x5')
    expect(parseParty('4x3_1x5')).toEqual(party)
  })

  it('falls back to the default party for invalid input', () => {
    expect(parseParty(null)).toEqual(DEFAULT_PARTY)
    expect(parseParty('0x3_4x21_abc')).toEqual(DEFAULT_PARTY)
  })

  it('round-trips monsters, omitting a count of one', () => {
    const entries = [
      { slug: 'goblin', count: 4 },
      { slug: 'bugbear', count: 1 },
    ]
    expect(serializeMonsters(entries)).toBe('goblin*4_bugbear')
    expect(parseMonsters('goblin*4_bugbear')).toEqual(entries)
  })

  it('merges duplicates and drops unknown or invalid entries', () => {
    const known = new Set(['goblin'])
    expect(parseMonsters('goblin_goblin*2_beholder_Goblin_goblin*0', known)).toEqual([
      { slug: 'goblin', count: 3 },
    ])
  })
})

describe('editing', () => {
  it('adds a new monster or increments an existing one', () => {
    const once = addMonster([], 'goblin')
    expect(once).toEqual([{ slug: 'goblin', count: 1 }])
    expect(addMonster(once, 'goblin')).toEqual([{ slug: 'goblin', count: 2 }])
  })

  it('removes a monster when its count drops to zero', () => {
    const entries = [
      { slug: 'goblin', count: 2 },
      { slug: 'wolf', count: 1 },
    ]
    expect(setMonsterCount(entries, 'goblin', 5)[0].count).toBe(5)
    expect(setMonsterCount(entries, 'wolf', 0)).toEqual([{ slug: 'goblin', count: 2 }])
  })
})
