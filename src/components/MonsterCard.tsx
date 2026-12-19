import { Link, useLocation } from 'react-router-dom'
import { crTier, formatCr, formatType } from '../lib/format.ts'
import type { Monster } from '../types/monster.ts'

interface Props {
  monster: Monster
  /** List filters the monster page links back to; the current URL's by default. */
  backSearch?: string
}

export default function MonsterCard({ monster, backSearch }: Props) {
  const location = useLocation()
  const search = backSearch ?? location.search
  return (
    <li>
      <Link to={`/monsters/${monster.slug}`} state={{ search }} className="monster-card">
        <span className={`cr-badge cr-${crTier(monster.challengeRating)}`}>
          <span className="cr-label">CR</span> {formatCr(monster.challengeRating)}
        </span>
        <span className="monster-card-body">
          <strong className="monster-card-name">{monster.name}</strong>
          <span className="muted">
            {monster.size} {formatType(monster.type, monster.subtype).toLowerCase()}
          </span>
        </span>
        <span className="monster-card-stats" aria-label="Armor class and hit points">
          <span title="Armor class">AC {monster.armorClass}</span>
          <span title="Hit points">HP {monster.hitPoints}</span>
        </span>
      </Link>
    </li>
  )
}
