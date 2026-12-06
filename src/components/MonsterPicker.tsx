import { useId, useMemo, useState } from 'react'
import { normaliseText } from '../lib/filters.ts'
import { formatCr } from '../lib/format.ts'
import type { Monster } from '../types/monster.ts'

const MAX_RESULTS = 8

interface Props {
  monsters: Monster[]
  onPick: (slug: string) => void
}

export default function MonsterPicker({ monsters, onPick }: Props) {
  const [query, setQuery] = useState('')
  const resultsId = useId()

  const results = useMemo(() => {
    const words = normaliseText(query).split(/\s+/).filter(Boolean)
    if (!words.length) return []
    return monsters
      .filter((m) => {
        const name = normaliseText(m.name)
        return words.every((w) => name.includes(w))
      })
      .slice(0, MAX_RESULTS)
  }, [monsters, query])

  return (
    <section className="panel" aria-labelledby="add-heading">
      <h2 id="add-heading">Add monsters</h2>
      <label className="field">
        <span>Search by name</span>
        <input
          type="search"
          placeholder="Goblin, owlbear…"
          value={query}
          aria-controls={resultsId}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <ul id={resultsId} className="picker-results" aria-label="Matching monsters">
        {results.map((m) => (
          <li key={m.slug}>
            <button
              type="button"
              className="picker-option"
              onClick={() => onPick(m.slug)}
              aria-label={`Add ${m.name}`}
            >
              <span>{m.name}</span>
              <span className="muted">
                CR {formatCr(m.challengeRating)} · {m.xp.toLocaleString('en-US')} XP
              </span>
            </button>
          </li>
        ))}
      </ul>
      {query.trim() && results.length === 0 && <p className="muted">No monster found.</p>}
    </section>
  )
}
