import type { Monster } from '../types/monster.ts'

export function makeMonster(overrides: Partial<Monster> = {}): Monster {
  return {
    slug: 'goblin',
    name: 'Goblin',
    size: 'Small',
    type: 'humanoid',
    subtype: 'goblinoid',
    alignment: 'neutral evil',
    armorClass: 15,
    armorNote: 'leather armor, shield',
    hitPoints: 7,
    hitDice: '2d6',
    speed: { walk: '30 ft.' },
    abilities: { str: 8, dex: 14, con: 10, int: 10, wis: 8, cha: 8 },
    savingThrows: [],
    skills: [{ name: 'Stealth', bonus: 6 }],
    damageVulnerabilities: [],
    damageResistances: [],
    damageImmunities: [],
    conditionImmunities: [],
    senses: { darkvision: '60 ft.', 'passive perception': '9' },
    languages: 'Common, Goblin',
    challengeRating: 0.25,
    xp: 50,
    proficiencyBonus: 2,
    traits: [],
    actions: [],
    reactions: [],
    legendaryActions: [],
    ...overrides,
  }
}

export const MONSTERS: Monster[] = [
  makeMonster(),
  makeMonster({
    slug: 'adult-red-dragon',
    name: 'Adult Red Dragon',
    size: 'Huge',
    type: 'dragon',
    subtype: undefined,
    challengeRating: 17,
    hitPoints: 256,
    armorClass: 19,
  }),
  makeMonster({
    slug: 'owlbear',
    name: 'Owlbear',
    size: 'Large',
    type: 'monstrosity',
    subtype: undefined,
    challengeRating: 3,
    hitPoints: 59,
  }),
  makeMonster({
    slug: 'young-red-dragon',
    name: 'Young Red Dragon',
    size: 'Large',
    type: 'dragon',
    subtype: undefined,
    challengeRating: 10,
    hitPoints: 178,
  }),
]

/** Replaces fetch so the dataset request resolves with the given monsters. */
export function mockDataset(monsters: Monster[] = MONSTERS) {
  return async () => new Response(JSON.stringify(monsters), { status: 200 })
}
