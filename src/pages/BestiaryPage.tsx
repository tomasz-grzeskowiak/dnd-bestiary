import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import FilterBar from '../components/FilterBar.tsx'
import MonsterCard from '../components/MonsterCard.tsx'
import {
  availableTypes,
  filterMonsters,
  parseFilters,
  toSearchParams,
  type Filters,
} from '../lib/filters.ts'
import { useMonsters } from '../lib/useMonsters.ts'
import type { Monster } from '../types/monster.ts'

const PAGE_SIZE = 48

export default function BestiaryPage() {
  const data = useMonsters()

  return (
    <section>
      <h1>Monsters</h1>
      {data.status === 'loading' && <p className="muted">Loading the bestiary…</p>}
      {data.status === 'error' && (
        <div className="notice" role="alert">
          <p>{data.error.message}</p>
          <button type="button" onClick={data.retry}>
            Try again
          </button>
        </div>
      )}
      {data.status === 'success' && <MonsterBrowser monsters={data.monsters} />}
    </section>
  )
}

function MonsterBrowser({ monsters }: { monsters: Monster[] }) {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])
  const types = useMemo(() => availableTypes(monsters), [monsters])
  const results = useMemo(() => filterMonsters(monsters, filters), [monsters, filters])

  // Reset "show more" whenever the filters change.
  const filterKey = params.toString()
  const [shown, setShown] = useState({ key: filterKey, count: PAGE_SIZE })
  const count = shown.key === filterKey ? shown.count : PAGE_SIZE

  function update(next: Filters) {
    setParams(toSearchParams(next), { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <FilterBar filters={filters} types={types} onChange={update} />

      <p className="result-count" aria-live="polite">
        {results.length === monsters.length
          ? `${monsters.length} monsters`
          : `${results.length} of ${monsters.length} monsters`}
      </p>

      {results.length === 0 ? (
        <p className="empty">No monster matches these filters.</p>
      ) : (
        <ul className="monster-grid">
          {results.slice(0, count).map((m) => (
            <MonsterCard key={m.slug} monster={m} />
          ))}
        </ul>
      )}

      {count < results.length && (
        <div className="show-more">
          <button
            type="button"
            onClick={() => setShown({ key: filterKey, count: count + PAGE_SIZE })}
          >
            Show more ({results.length - count} left)
          </button>
        </div>
      )}
    </>
  )
}
