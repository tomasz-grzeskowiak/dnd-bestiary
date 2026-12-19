import { describe, expect, it } from 'vitest'
import { makeMonster } from '../test/fixtures.ts'
import { features, nearest, similarMonsters, standardise } from './similar.ts'
import { evaluate, family, median } from './similarEvaluation.ts'

describe('features', () => {
  it('does not depend on challenge rating, XP or type', () => {
    const changed = makeMonster({ challengeRating: 20, xp: 25000, type: 'dragon' })
    expect(features(changed)).toEqual(features(makeMonster()))
  })

  it('uses the fastest movement and whether the monster flies', () => {
    const flyer = makeMonster({ speed: { walk: '10 ft.', fly: '60 ft. (hover)' } })
    expect(features(flyer).slice(-2)).toEqual([60, 1])
    expect(features(makeMonster()).slice(-2)).toEqual([30, 0])
  })
})

describe('standardise', () => {
  it('gives every column mean 0 and standard deviation 1', () => {
    expect(
      standardise([
        [1, 100],
        [3, 300],
      ]),
    ).toEqual([
      [-1, -1],
      [1, 1],
    ])
  })

  it('turns a constant column into zeros instead of NaN', () => {
    expect(standardise([[5], [5]])).toEqual([[0], [0]])
  })
})

describe('nearest', () => {
  const rows = [[0], [10], [1], [3]]

  it('returns the closest rows first, without the target', () => {
    expect(nearest(rows, 0, 2)).toEqual([2, 3])
  })

  it('skips rows that are not allowed', () => {
    expect(nearest(rows, 0, 2, (i) => i !== 2)).toEqual([3, 1])
  })
})

describe('similarMonsters', () => {
  const monsters = [
    makeMonster(),
    makeMonster({ slug: 'giant', name: 'Giant', size: 'Huge', hitPoints: 200, armorClass: 17 }),
    makeMonster({ slug: 'kobold', name: 'Kobold', hitPoints: 5, armorClass: 12 }),
  ]

  it('ranks other monsters by how close their stats are', () => {
    expect(similarMonsters(monsters, 'goblin').map((m) => m.slug)).toEqual(['kobold', 'giant'])
    expect(similarMonsters(monsters, 'goblin', 1)).toHaveLength(1)
  })

  it('returns nothing for an unknown monster', () => {
    expect(similarMonsters(monsters, 'beholder')).toEqual([])
  })
})

describe('evaluation', () => {
  it.each([
    ['Adult Red Dragon', 'dragon'],
    ['Werebear, Bear Form', 'werebear'],
    ['Deep Gnome (Svirfneblin)', 'gnome'],
    ['Owlbear', 'owlbear'],
  ])('puts %s in the %s family', (name, expected) => {
    expect(family(name)).toBe(expected)
  })

  it('takes the median of odd and even lists', () => {
    expect(median([9, 1, 2])).toBe(2)
    expect(median([1, 2, 4, 9])).toBe(3)
  })

  it('leaves the family out of the prediction when asked', () => {
    const monsters = [
      makeMonster({ name: 'Red Dragon', hitPoints: 100, challengeRating: 10 }),
      makeMonster({ name: 'Blue Dragon', hitPoints: 100, challengeRating: 10 }),
      makeMonster({ name: 'Rat', hitPoints: 1, challengeRating: 0 }),
      makeMonster({ name: 'Bat', hitPoints: 1, challengeRating: 0 }),
    ]
    // Each monster has an identical twin, so one neighbour predicts CR perfectly…
    expect(evaluate(monsters, { k: 1 }).allFeatures).toBe(0)
    // …until the two dragons may no longer see each other: errors 10, 10, 0, 0.
    expect(evaluate(monsters, { k: 1, excludeFamily: true }).allFeatures).toBe(5)
  })
})
