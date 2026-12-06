/** Ability score keys in stat block order. */
export const ABILITIES = ['str', 'dex', 'con', 'int', 'wis', 'cha'] as const
export type Ability = (typeof ABILITIES)[number]

export type Size = 'Tiny' | 'Small' | 'Medium' | 'Large' | 'Huge' | 'Gargantuan'
export const SIZES: Size[] = ['Tiny', 'Small', 'Medium', 'Large', 'Huge', 'Gargantuan']

export interface NamedText {
  name: string
  desc: string
}

export interface Bonus {
  name: string
  bonus: number
}

/** A monster as stored in public/data/monsters.json (normalised from the SRD API). */
export interface Monster {
  slug: string
  name: string
  size: Size
  type: string
  subtype?: string
  alignment: string
  armorClass: number
  armorNote?: string
  hitPoints: number
  hitDice: string
  speed: Record<string, string>
  abilities: Record<Ability, number>
  savingThrows: Bonus[]
  skills: Bonus[]
  damageVulnerabilities: string[]
  damageResistances: string[]
  damageImmunities: string[]
  conditionImmunities: string[]
  senses: Record<string, string>
  languages: string
  challengeRating: number
  xp: number
  proficiencyBonus: number
  image?: string
  traits: NamedText[]
  actions: NamedText[]
  reactions: NamedText[]
  legendaryActions: NamedText[]
}
