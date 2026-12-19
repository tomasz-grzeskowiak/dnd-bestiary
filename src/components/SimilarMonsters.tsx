import { useMemo } from 'react'
import { similarMonsters } from '../lib/similar.ts'
import type { Monster } from '../types/monster.ts'
import MonsterCard from './MonsterCard.tsx'

interface Props {
  monster: Monster
  monsters: Monster[]
  /** List filters to keep for the "All monsters" link on the next page. */
  backSearch: string
}

export default function SimilarMonsters({ monster, monsters, backSearch }: Props) {
  const similar = useMemo(() => similarMonsters(monsters, monster.slug), [monsters, monster.slug])
  if (similar.length === 0) return null

  return (
    <section className="similar" aria-labelledby="similar-heading">
      <h2 id="similar-heading">Similar monsters</h2>
      <ul className="monster-grid">
        {similar.map((m) => (
          <MonsterCard key={m.slug} monster={m} backSearch={backSearch} />
        ))}
      </ul>
      <details className="fine-print">
        <summary>How are these chosen?</summary>
        <p>
          They are the nearest neighbours (k-NN) by hit points, armor class, the six ability scores,
          size, top speed and whether the monster flies, each scaled to count equally. Type and
          challenge rating are not used, and neither are traits or actions, so two monsters with
          similar numbers can still play very differently.
        </p>
      </details>
    </section>
  )
}
