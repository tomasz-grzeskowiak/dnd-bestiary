import type { Monster, Size } from '../types/monster.ts'
import { SIZES } from '../types/monster.ts'

export const SORTS = {
  name: 'Name',
  'cr-asc': 'CR (low to high)',
  'cr-desc': 'CR (high to low)',
  'hp-desc': 'Hit points (high to low)',
} as const
export type Sort = keyof typeof SORTS

export interface Filters {
  q: string
  type: string
  size: Size | ''
  crMin: number | null
  crMax: number | null
  sort: Sort
}

export const DEFAULT_FILTERS: Filters = {
  q: '',
  type: '',
  size: '',
  crMin: null,
  crMax: null,
  sort: 'name',
}

/** Every challenge rating that exists in 5e, in order. */
export const CR_STEPS = [0, 0.125, 0.25, 0.5, ...Array.from({ length: 30 }, (_, i) => i + 1)]

function parseCr(value: string | null): number | null {
  if (value === null || value === '') return null
  const n = Number(value)
  return CR_STEPS.includes(n) ? n : null
}

/** Reads filters from the URL, ignoring anything invalid. */
export function parseFilters(params: URLSearchParams): Filters {
  const size = params.get('size') ?? ''
  const sort = params.get('sort') ?? ''
  return {
    q: params.get('q') ?? '',
    type: params.get('type') ?? '',
    size: (SIZES as string[]).includes(size) ? (size as Size) : '',
    crMin: parseCr(params.get('crMin')),
    crMax: parseCr(params.get('crMax')),
    sort: sort in SORTS ? (sort as Sort) : 'name',
  }
}

/** Writes filters back to the URL, leaving defaults out so links stay short. */
export function toSearchParams(filters: Filters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q)
  if (filters.type) params.set('type', filters.type)
  if (filters.size) params.set('size', filters.size)
  if (filters.crMin !== null) params.set('crMin', String(filters.crMin))
  if (filters.crMax !== null) params.set('crMax', String(filters.crMax))
  if (filters.sort !== 'name') params.set('sort', filters.sort)
  return params
}

/** Lower-case and strip accents, so "Ettin" matches "ettin" and "é" matches "e". */
export function normaliseText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim()
}

const COMPARATORS: Record<Sort, (a: Monster, b: Monster) => number> = {
  name: (a, b) => a.name.localeCompare(b.name),
  'cr-asc': (a, b) => a.challengeRating - b.challengeRating || a.name.localeCompare(b.name),
  'cr-desc': (a, b) => b.challengeRating - a.challengeRating || a.name.localeCompare(b.name),
  'hp-desc': (a, b) => b.hitPoints - a.hitPoints || a.name.localeCompare(b.name),
}

export function filterMonsters(monsters: Monster[], filters: Filters): Monster[] {
  const words = normaliseText(filters.q).split(/\s+/).filter(Boolean)
  return monsters
    .filter((m) => {
      if (filters.type && m.type !== filters.type) return false
      if (filters.size && m.size !== filters.size) return false
      if (filters.crMin !== null && m.challengeRating < filters.crMin) return false
      if (filters.crMax !== null && m.challengeRating > filters.crMax) return false
      if (words.length) {
        const name = normaliseText(m.name)
        if (!words.every((w) => name.includes(w))) return false
      }
      return true
    })
    .sort(COMPARATORS[filters.sort])
}

/** Creature types present in the data, for the type filter. */
export function availableTypes(monsters: Monster[]): string[] {
  return [...new Set(monsters.map((m) => m.type))].sort()
}
