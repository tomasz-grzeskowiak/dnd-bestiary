/**
 * Encounter difficulty using the 5e (2014) Dungeon Master's Guide method:
 * add up monster XP, apply a multiplier for the number of monsters (shifted for
 * very small or large parties), and compare against the party's XP thresholds.
 */

export type Difficulty = 'trivial' | 'easy' | 'medium' | 'hard' | 'deadly'

export interface PartyGroup {
  count: number
  level: number
}

export interface EncounterEntry {
  slug: string
  count: number
}

export interface Thresholds {
  easy: number
  medium: number
  hard: number
  deadly: number
}

export const MIN_LEVEL = 1
export const MAX_LEVEL = 20

/** XP thresholds per character, indexed by level − 1: [easy, medium, hard, deadly]. */
const THRESHOLDS: [number, number, number, number][] = [
  [25, 50, 75, 100],
  [50, 100, 150, 200],
  [75, 150, 225, 400],
  [125, 250, 375, 500],
  [250, 500, 750, 1100],
  [300, 600, 900, 1400],
  [350, 750, 1100, 1700],
  [450, 900, 1400, 2100],
  [550, 1100, 1600, 2400],
  [600, 1200, 1900, 2800],
  [800, 1600, 2400, 3600],
  [1000, 2000, 3000, 4500],
  [1100, 2200, 3400, 5100],
  [1250, 2500, 3800, 5700],
  [1400, 2800, 4300, 6400],
  [1600, 3200, 4800, 7200],
  [2000, 3900, 5900, 8800],
  [2100, 4200, 6300, 9500],
  [2400, 4900, 7300, 10900],
  [2800, 5700, 8500, 12700],
]

/** The multiplier ladder. The ends (×0.5 and ×5) are only reached through the party-size shift. */
const MULTIPLIERS = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]

export function partySize(party: PartyGroup[]): number {
  return party.reduce((sum, g) => sum + g.count, 0)
}

export function partyThresholds(party: PartyGroup[]): Thresholds {
  const total: Thresholds = { easy: 0, medium: 0, hard: 0, deadly: 0 }
  for (const { count, level } of party) {
    const [easy, medium, hard, deadly] = THRESHOLDS[clampLevel(level) - 1]
    total.easy += easy * count
    total.medium += medium * count
    total.hard += hard * count
    total.deadly += deadly * count
  }
  return total
}

/** Index on the ladder for a number of monsters, before the party-size shift. */
function baseStep(monsters: number): number {
  if (monsters <= 1) return 1
  if (monsters === 2) return 2
  if (monsters <= 6) return 3
  if (monsters <= 10) return 4
  if (monsters <= 14) return 5
  return 6
}

/**
 * Encounter multiplier. Parties of fewer than three characters use the next higher
 * multiplier; parties of six or more use the next lower one.
 */
export function encounterMultiplier(monsters: number, characters: number): number {
  if (monsters <= 0) return 1
  let step = baseStep(monsters)
  if (characters < 3) step += 1
  else if (characters >= 6) step -= 1
  return MULTIPLIERS[step]
}

export function rateDifficulty(adjustedXp: number, thresholds: Thresholds): Difficulty {
  if (adjustedXp >= thresholds.deadly) return 'deadly'
  if (adjustedXp >= thresholds.hard) return 'hard'
  if (adjustedXp >= thresholds.medium) return 'medium'
  if (adjustedXp >= thresholds.easy) return 'easy'
  return 'trivial'
}

export interface EncounterResult {
  monsterCount: number
  totalXp: number
  multiplier: number
  adjustedXp: number
  /** XP each character earns: the unadjusted total split evenly. */
  xpPerCharacter: number
  thresholds: Thresholds
  difficulty: Difficulty
}

export function evaluateEncounter(
  party: PartyGroup[],
  monsters: { xp: number; count: number }[],
): EncounterResult {
  const characters = partySize(party)
  const monsterCount = monsters.reduce((sum, m) => sum + m.count, 0)
  const totalXp = monsters.reduce((sum, m) => sum + m.xp * m.count, 0)
  const multiplier = encounterMultiplier(monsterCount, characters)
  const adjustedXp = Math.round(totalXp * multiplier)
  const thresholds = partyThresholds(party)
  return {
    monsterCount,
    totalXp,
    multiplier,
    adjustedXp,
    xpPerCharacter: characters > 0 ? Math.floor(totalXp / characters) : 0,
    thresholds,
    difficulty: monsterCount === 0 ? 'trivial' : rateDifficulty(adjustedXp, thresholds),
  }
}

/* ---------- URL format ---------- */
// party: "4x3_1x5" (four level-3 characters and one level-5)
// monsters: "goblin*4_bugbear" (four goblins and one bugbear)

export const DEFAULT_PARTY: PartyGroup[] = [{ count: 4, level: 3 }]
const MAX_COUNT = 99

function clampLevel(level: number): number {
  return Math.min(MAX_LEVEL, Math.max(MIN_LEVEL, Math.round(level)))
}

const isCount = (n: number) => Number.isInteger(n) && n >= 1 && n <= MAX_COUNT

export function serializeParty(party: PartyGroup[]): string {
  return party.map((g) => `${g.count}x${g.level}`).join('_')
}

export function parseParty(value: string | null): PartyGroup[] {
  if (!value) return DEFAULT_PARTY
  const groups = value.split('_').flatMap((part) => {
    const match = /^(\d+)x(\d+)$/.exec(part)
    if (!match) return []
    const count = Number(match[1])
    const level = Number(match[2])
    return isCount(count) && level >= MIN_LEVEL && level <= MAX_LEVEL ? [{ count, level }] : []
  })
  return groups.length ? groups : DEFAULT_PARTY
}

export function serializeMonsters(entries: EncounterEntry[]): string {
  return entries.map((e) => (e.count === 1 ? e.slug : `${e.slug}*${e.count}`)).join('_')
}

export function parseMonsters(value: string | null, knownSlugs?: Set<string>): EncounterEntry[] {
  if (!value) return []
  const entries: EncounterEntry[] = []
  for (const part of value.split('_')) {
    const match = /^([a-z0-9-]+)(?:\*(\d+))?$/.exec(part)
    if (!match) continue
    const slug = match[1]
    const count = match[2] ? Number(match[2]) : 1
    if (!isCount(count) || (knownSlugs && !knownSlugs.has(slug))) continue
    const existing = entries.find((e) => e.slug === slug)
    if (existing) existing.count = Math.min(MAX_COUNT, existing.count + count)
    else entries.push({ slug, count })
  }
  return entries
}

/** Adds one of a monster, or one more if it is already in the encounter. */
export function addMonster(entries: EncounterEntry[], slug: string): EncounterEntry[] {
  return entries.some((e) => e.slug === slug)
    ? entries.map((e) => (e.slug === slug ? { ...e, count: Math.min(MAX_COUNT, e.count + 1) } : e))
    : [...entries, { slug, count: 1 }]
}

export function setMonsterCount(
  entries: EncounterEntry[],
  slug: string,
  count: number,
): EncounterEntry[] {
  if (count <= 0) return entries.filter((e) => e.slug !== slug)
  return entries.map((e) => (e.slug === slug ? { ...e, count: Math.min(MAX_COUNT, count) } : e))
}
