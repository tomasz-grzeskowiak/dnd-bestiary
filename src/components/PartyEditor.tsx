import { MAX_LEVEL, MIN_LEVEL, partySize, type PartyGroup } from '../lib/encounter.ts'
import Stepper from './Stepper.tsx'

const LEVELS = Array.from({ length: MAX_LEVEL - MIN_LEVEL + 1 }, (_, i) => i + MIN_LEVEL)

interface Props {
  party: PartyGroup[]
  onChange: (party: PartyGroup[]) => void
}

export default function PartyEditor({ party, onChange }: Props) {
  const update = (index: number, group: Partial<PartyGroup>) =>
    onChange(party.map((g, i) => (i === index ? { ...g, ...group } : g)))

  return (
    <section className="panel" aria-labelledby="party-heading">
      <h2 id="party-heading">Party</h2>
      <ul className="party-list">
        {party.map((group, i) => (
          <li key={i} className="party-row">
            <Stepper
              label={`Characters in group ${i + 1}`}
              value={group.count}
              min={1}
              onChange={(count) => update(i, { count })}
            />
            <label className="party-level">
              <span>{group.count === 1 ? 'character at level' : 'characters at level'}</span>
              <select
                value={group.level}
                onChange={(e) => update(i, { level: Number(e.target.value) })}
              >
                {LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
            </label>
            {party.length > 1 && (
              <button
                type="button"
                className="icon-button"
                aria-label={`Remove group ${i + 1}`}
                onClick={() => onChange(party.filter((_, j) => j !== i))}
              >
                ×
              </button>
            )}
          </li>
        ))}
      </ul>
      <div className="panel-footer">
        <span className="muted">
          {partySize(party)} {partySize(party) === 1 ? 'character' : 'characters'}
        </span>
        <button
          type="button"
          className="button-ghost"
          onClick={() => onChange([...party, { count: 1, level: party.at(-1)?.level ?? 1 }])}
        >
          Add a group
        </button>
      </div>
    </section>
  )
}
