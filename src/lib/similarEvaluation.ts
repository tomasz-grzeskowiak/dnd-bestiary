/**
 * Sanity check for "similar monsters". There are no labels for similarity, so this asks a
 * question with a known answer: how well do a monster's neighbours predict its challenge
 * rating, which the model never sees? Used by `npm run evaluate`, not by the app.
 */
import type { Monster } from '../types/monster.ts'
import { NEIGHBOURS, features, nearest, standardise } from './similar.ts'

/**
 * Rough family name: "Adult Red Dragon" → "dragon", "Werebear, Bear Form" → "werebear".
 * Near-copies of a monster make prediction look easier than it is.
 */
export function family(name: string): string {
  const base = name.split(/[,(]/)[0].trim().toLowerCase()
  return base.split(/\s+/).at(-1) ?? base
}

const mean = (values: number[]) => values.reduce((sum, v) => sum + v, 0) / values.length

export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export interface Evaluation {
  /** Mean absolute error in CR when always guessing the median CR. */
  medianBaseline: number
  /** The same neighbours method using hit points only. */
  hitPointsOnly: number
  /** Neighbours over all features: what the app shows. */
  allFeatures: number
}

/** Leave-one-out: each monster is predicted from the others, optionally without its family. */
export function evaluate(
  monsters: Monster[],
  { excludeFamily = false, k = NEIGHBOURS } = {},
): Evaluation {
  const rows = standardise(monsters.map(features))
  const hitPoints = rows.map((row) => row.slice(0, 1))
  const families = monsters.map((m) => family(m.name))
  const cr = monsters.map((m) => m.challengeRating)

  const error = (predict: (target: number, allowed: (i: number) => boolean) => number) =>
    mean(
      monsters.map((_, target) => {
        const allowed = (i: number) =>
          i !== target && !(excludeFamily && families[i] === families[target])
        return Math.abs(cr[target] - predict(target, allowed))
      }),
    )
  const neighbours = (data: number[][]) =>
    error((target, allowed) => mean(nearest(data, target, k, allowed).map((i) => cr[i])))

  return {
    medianBaseline: error((_, allowed) => median(cr.filter((_, i) => allowed(i)))),
    hitPointsOnly: neighbours(hitPoints),
    allFeatures: neighbours(rows),
  }
}
