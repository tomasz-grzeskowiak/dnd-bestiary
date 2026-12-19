import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import SimilarMonsters from '../components/SimilarMonsters.tsx'
import StatBlock from '../components/StatBlock.tsx'
import { addToSavedEncounter } from '../lib/encounterStorage.ts'
import { useMonsters } from '../lib/useMonsters.ts'
import type { Monster } from '../types/monster.ts'

export default function MonsterPage() {
  const { slug } = useParams()
  const location = useLocation()
  const data = useMonsters()
  const navigate = useNavigate()

  // Return to the list with the filters the user came from.
  const backSearch = (location.state as { search?: string } | null)?.search ?? ''
  const back = (
    <Link to={{ pathname: '/', search: backSearch }} className="back-link">
      ← All monsters
    </Link>
  )

  if (data.status === 'loading') return <p className="muted">Loading…</p>
  if (data.status === 'error') {
    return (
      <div className="notice" role="alert">
        <p>{data.error.message}</p>
        <button type="button" onClick={data.retry}>
          Try again
        </button>
      </div>
    )
  }

  const monster = data.monsters.find((m) => m.slug === slug)
  if (!monster) {
    return (
      <section>
        {back}
        <h1>Unknown monster</h1>
        <p>
          There is no monster called “{slug}” in the SRD. <Link to="/">Browse all monsters</Link>.
        </p>
      </section>
    )
  }

  return (
    <div className="monster-page">
      <title>{`${monster.name} — Bestiary`}</title>
      <div className="monster-toolbar">
        {back}
        <button
          type="button"
          onClick={() =>
            navigate({
              pathname: '/encounter',
              search: addToSavedEncounter(monster.slug).toString(),
            })
          }
        >
          Add to encounter
        </button>
      </div>
      <div className="monster-layout">
        <StatBlock monster={monster} />
        <MonsterImage key={monster.slug} monster={monster} />
      </div>
      <SimilarMonsters monster={monster} monsters={data.monsters} backSearch={backSearch} />
    </div>
  )
}

function MonsterImage({ monster }: { monster: Monster }) {
  const [failed, setFailed] = useState(false)
  if (!monster.image || failed) return null
  return (
    <figure className="monster-figure">
      <img
        src={monster.image}
        alt={`Illustration of the ${monster.name}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
    </figure>
  )
}
