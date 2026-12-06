/**
 * Downloads every monster from the D&D 5e SRD API and writes a compact, normalised
 * dataset to public/data/monsters.json. Run with `npm run data`.
 *
 * The dataset is committed, so builds and tests never depend on the API being up.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import type { Monster, NamedText, Size } from '../src/types/monster.ts'

const API = 'https://www.dnd5eapi.co'
const OUT = new URL('../public/data/monsters.json', import.meta.url)
const CONCURRENCY = 8

interface ApiRef {
  index: string
  name: string
  url: string
}

interface ApiMonster {
  index: string
  name: string
  size: Size
  type: string
  subtype?: string
  alignment: string
  armor_class: { type: string; value: number; armor?: ApiRef[]; desc?: string }[]
  hit_points: number
  hit_points_roll?: string
  hit_dice: string
  speed: Record<string, string | boolean>
  strength: number
  dexterity: number
  constitution: number
  intelligence: number
  wisdom: number
  charisma: number
  proficiencies: { value: number; proficiency: ApiRef }[]
  damage_vulnerabilities: string[]
  damage_resistances: string[]
  damage_immunities: string[]
  condition_immunities: ApiRef[]
  senses: Record<string, string | number>
  languages: string
  challenge_rating: number
  proficiency_bonus: number
  xp: number
  image?: string
  special_abilities?: NamedText[]
  actions?: NamedText[]
  reactions?: NamedText[]
  legendary_actions?: NamedText[]
}

async function getJson<T>(path: string, attempt = 1): Promise<T> {
  try {
    const res = await fetch(API + path)
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`)
    return (await res.json()) as T
  } catch (err) {
    if (attempt >= 3) throw err
    await new Promise((r) => setTimeout(r, 500 * attempt))
    return getJson<T>(path, attempt + 1)
  }
}

function armorNote(ac: ApiMonster['armor_class'][number] | undefined): string | undefined {
  if (!ac) return undefined
  if (ac.armor?.length) return ac.armor.map((a) => a.name.toLowerCase()).join(', ')
  if (ac.type === 'natural') return 'natural armor'
  if (ac.type === 'dex') return undefined
  return ac.desc ?? ac.type
}

/** The API stores hovering as `hover: true`; the books write it as "fly 60 ft. (hover)". */
function normaliseSpeed(speed: ApiMonster['speed']): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [mode, value] of Object.entries(speed)) {
    if (typeof value === 'string') out[mode] = value
  }
  if (speed.hover === true && out.fly) out.fly += ' (hover)'
  return out
}

const texts = (list: NamedText[] | undefined): NamedText[] =>
  (list ?? []).map(({ name, desc }) => ({ name, desc }))

function bonuses(m: ApiMonster, prefix: string) {
  return m.proficiencies
    .filter((p) => p.proficiency.name.startsWith(prefix))
    .map((p) => ({ name: p.proficiency.name.slice(prefix.length), bonus: p.value }))
}

function normalise(m: ApiMonster): Monster {
  const ac = m.armor_class[0]
  return {
    slug: m.index,
    name: m.name,
    size: m.size,
    type: m.type,
    ...(m.subtype ? { subtype: m.subtype } : {}),
    alignment: m.alignment,
    armorClass: ac?.value ?? 10,
    ...(armorNote(ac) ? { armorNote: armorNote(ac) } : {}),
    hitPoints: m.hit_points,
    hitDice: m.hit_points_roll ?? m.hit_dice,
    speed: normaliseSpeed(m.speed),
    abilities: {
      str: m.strength,
      dex: m.dexterity,
      con: m.constitution,
      int: m.intelligence,
      wis: m.wisdom,
      cha: m.charisma,
    },
    savingThrows: bonuses(m, 'Saving Throw: '),
    skills: bonuses(m, 'Skill: '),
    damageVulnerabilities: m.damage_vulnerabilities,
    damageResistances: m.damage_resistances,
    damageImmunities: m.damage_immunities,
    conditionImmunities: m.condition_immunities.map((c) => c.name),
    senses: Object.fromEntries(
      Object.entries(m.senses).map(([k, v]) => [k.replaceAll('_', ' '), String(v)]),
    ),
    languages: m.languages,
    challengeRating: m.challenge_rating,
    xp: m.xp,
    proficiencyBonus: m.proficiency_bonus,
    ...(m.image ? { image: API + m.image } : {}),
    traits: texts(m.special_abilities),
    actions: texts(m.actions),
    reactions: texts(m.reactions),
    legendaryActions: texts(m.legendary_actions),
  }
}

async function main() {
  const { results } = await getJson<{ results: ApiRef[] }>('/api/2014/monsters')
  const monsters: Monster[] = new Array(results.length)
  let next = 0

  async function worker() {
    while (next < results.length) {
      const i = next++
      monsters[i] = normalise(await getJson<ApiMonster>(results[i].url))
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker))

  monsters.sort((a, b) => a.name.localeCompare(b.name))
  await mkdir(new URL('.', OUT), { recursive: true })
  await writeFile(OUT, JSON.stringify(monsters) + '\n')
  console.log(`Wrote ${monsters.length} monsters to ${OUT.pathname}`)
}

await main()
