import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EncounterSummary from '../components/EncounterSummary.tsx'
import MonsterPicker from '../components/MonsterPicker.tsx'
import PartyEditor from '../components/PartyEditor.tsx'
import Stepper from '../components/Stepper.tsx'
import { addMonster, evaluateEncounter, setMonsterCount } from '../lib/encounter.ts'
import {
  encounterFromParams,
  encounterToParams,
  loadSavedEncounter,
  saveEncounter,
  type EncounterState,
} from '../lib/encounterStorage.ts'
import { formatCr } from '../lib/format.ts'
import { useMonsters } from '../lib/useMonsters.ts'
import type { Monster } from '../types/monster.ts'

export default function EncounterPage() {
  const data = useMonsters()
  return (
    <section>
      <title>Encounter builder — Bestiary</title>
      <h1>Encounter builder</h1>
      {data.status === 'loading' && <p className="muted">Loading the bestiary…</p>}
      {data.status === 'error' && (
        <div className="notice" role="alert">
          <p>{data.error.message}</p>
          <button type="button" onClick={data.retry}>
            Try again
          </button>
        </div>
      )}
      {data.status === 'success' && <EncounterBuilder monsters={data.monsters} />}
    </section>
  )
}

function EncounterBuilder({ monsters }: { monsters: Monster[] }) {
  const [params, setParams] = useSearchParams()
  const bySlug = useMemo(() => new Map(monsters.map((m) => [m.slug, m])), [monsters])
  const known = useMemo(() => new Set(bySlug.keys()), [bySlug])

  // An empty URL means "continue where I left off".
  const hasState = params.has('party') || params.has('m')
  useEffect(() => {
    if (hasState) return
    const saved = loadSavedEncounter()
    if (saved) setParams(saved, { replace: true, preventScrollReset: true })
  }, [hasState, setParams])

  const state = useMemo(() => encounterFromParams(params, known), [params, known])
  const result = useMemo(
    () =>
      evaluateEncounter(
        state.party,
        state.monsters.map((e) => ({ xp: bySlug.get(e.slug)!.xp, count: e.count })),
      ),
    [state, bySlug],
  )

  function update(next: Partial<EncounterState>) {
    const nextParams = encounterToParams({ ...state, ...next })
    setParams(nextParams, { replace: true, preventScrollReset: true })
    saveEncounter(nextParams)
  }

  return (
    <div className="encounter-layout">
      <div className="encounter-main">
        <PartyEditor party={state.party} onChange={(party) => update({ party })} />
        <MonsterPicker
          monsters={monsters}
          onPick={(slug) => update({ monsters: addMonster(state.monsters, slug) })}
        />
        <section className="panel" aria-labelledby="encounter-heading">
          <h2 id="encounter-heading">Monsters in this encounter</h2>
          {state.monsters.length === 0 ? (
            <p className="muted">
              No monsters yet. Search above, or use “Add to encounter” on any monster page.
            </p>
          ) : (
            <ul className="encounter-list">
              {state.monsters.map((entry) => {
                const m = bySlug.get(entry.slug)!
                return (
                  <li key={entry.slug} className="encounter-row">
                    <span className="encounter-name">
                      <Link to={`/monsters/${m.slug}`}>{m.name}</Link>
                      <span className="muted">
                        CR {formatCr(m.challengeRating)} · {m.xp.toLocaleString('en-US')} XP each
                      </span>
                    </span>
                    <Stepper
                      label={`Number of ${m.name}`}
                      value={entry.count}
                      onChange={(count) =>
                        update({ monsters: setMonsterCount(state.monsters, m.slug, count) })
                      }
                    />
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>

      <aside className="encounter-aside">
        <EncounterSummary result={result} />
        <EncounterActions
          empty={state.monsters.length === 0}
          onClear={() => update({ monsters: [] })}
        />
      </aside>
    </div>
  )
}

function EncounterActions({ empty, onClear }: { empty: boolean; onClear: () => void }) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked: the address bar still has the link.
    }
  }

  return (
    <div className="encounter-actions">
      <button type="button" onClick={copyLink}>
        {copied ? 'Link copied' : 'Copy share link'}
      </button>
      <button type="button" className="button-ghost" disabled={empty} onClick={onClear}>
        Clear monsters
      </button>
    </div>
  )
}
