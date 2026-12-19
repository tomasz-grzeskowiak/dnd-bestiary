/**
 * "Similar monsters": k-nearest neighbours over standardised combat stats.
 *
 * Challenge rating, XP and proficiency bonus are deliberately not features. They are
 * summaries of the other stats, and leaving them out means CR can be used to check the
 * result (see similarEvaluation.ts). Creature type is left out too, so a match across
 * types, like Owlbear and Polar Bear, comes from the numbers alone.
 */
import { ABILITIES, SIZES, type Monster } from '../types/monster.ts'

/** Fastest movement of any kind, in feet. */
function topSpeed(monster: Monster): number {
  return Math.max(0, ...Object.values(monster.speed).map((s) => Number.parseInt(s, 10) || 0))
}

/** A monster as raw numbers, before scaling. Hit points first; see similarEvaluation.ts. */
export function features(monster: Monster): number[] {
  return [
    // Hit points run from 1 to 676, so compare ratios (10 vs 20), not differences.
    Math.log(monster.hitPoints),
    monster.armorClass,
    ...ABILITIES.map((ability) => monster.abilities[ability]),
    SIZES.indexOf(monster.size),
    topSpeed(monster),
    monster.speed.fly ? 1 : 0,
  ]
}

/** Rescales every column to mean 0 and standard deviation 1, so each stat counts equally. */
export function standardise(rows: number[][]): number[][] {
  if (rows.length === 0) return []
  const stats = rows[0].map((_, col) => {
    const mean = rows.reduce((sum, row) => sum + row[col], 0) / rows.length
    const variance = rows.reduce((sum, row) => sum + (row[col] - mean) ** 2, 0) / rows.length
    // A constant column carries no information; dividing by 1 turns it into zeros.
    return { mean, sd: Math.sqrt(variance) || 1 }
  })
  return rows.map((row) => row.map((value, col) => (value - stats[col].mean) / stats[col].sd))
}

/** Indices of the k rows closest to `target` by Euclidean distance, nearest first. */
export function nearest(
  rows: number[][],
  target: number,
  k: number,
  allowed: (index: number) => boolean = () => true,
): number[] {
  return rows
    .map((row, index) => ({
      index,
      // Squared distance gives the same order as distance, without the square root.
      distance: row.reduce((sum, value, col) => sum + (value - rows[target][col]) ** 2, 0),
    }))
    .filter(({ index }) => index !== target && allowed(index))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, k)
    .map(({ index }) => index)
}

/** How many neighbours the monster page shows, and how many the evaluation uses. */
export const NEIGHBOURS = 6

export function similarMonsters(monsters: Monster[], slug: string, k = NEIGHBOURS): Monster[] {
  const target = monsters.findIndex((m) => m.slug === slug)
  if (target === -1) return []
  const rows = standardise(monsters.map(features))
  return nearest(rows, target, k).map((index) => monsters[index])
}
