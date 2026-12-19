/** Prints how well "similar monsters" predict challenge rating. Run with `npm run evaluate`. */
import { readFile } from 'node:fs/promises'
import { NEIGHBOURS } from '../src/lib/similar.ts'
import { evaluate } from '../src/lib/similarEvaluation.ts'
import type { Monster } from '../src/types/monster.ts'

const file = new URL('../public/data/monsters.json', import.meta.url)
const monsters = JSON.parse(await readFile(file, 'utf8')) as Monster[]

const row = (result: ReturnType<typeof evaluate>) => ({
  'Always guess the median CR': result.medianBaseline.toFixed(2),
  'Neighbours by hit points only': result.hitPointsOnly.toFixed(2),
  'Neighbours by all features': result.allFeatures.toFixed(2),
})

console.log(`Mean absolute error in CR, ${monsters.length} monsters, k = ${NEIGHBOURS}`)
console.table({
  'Leave one out': row(evaluate(monsters)),
  'Leave the family out': row(evaluate(monsters, { excludeFamily: true })),
})
