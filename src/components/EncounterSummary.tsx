import type { Difficulty, EncounterResult } from '../lib/encounter.ts'

const LABELS: Record<Difficulty, string> = {
  trivial: 'Trivial',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  deadly: 'Deadly',
}

const fmt = (n: number) => n.toLocaleString('en-US')

/** Bar from 0 to 1.25× the deadly threshold, with a tick for each threshold. */
function DifficultyMeter({ result }: { result: EncounterResult }) {
  const { thresholds, adjustedXp, difficulty } = result
  const max = Math.max(thresholds.deadly * 1.25, adjustedXp, 1)
  const pct = (xp: number) => `${Math.min(100, (xp / max) * 100)}%`
  const ticks = [
    ['Easy', thresholds.easy],
    ['Medium', thresholds.medium],
    ['Hard', thresholds.hard],
    ['Deadly', thresholds.deadly],
  ] as const

  return (
    <div className="meter" aria-hidden="true">
      <div className="meter-track">
        <div className={`meter-fill difficulty-${difficulty}`} style={{ width: pct(adjustedXp) }} />
        {ticks.map(([label, xp]) => (
          <span key={label} className="meter-tick" style={{ left: pct(xp) }}>
            <span className="meter-label">{label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export default function EncounterSummary({ result }: { result: EncounterResult }) {
  const { thresholds } = result
  return (
    <section className="panel encounter-summary" aria-labelledby="summary-heading">
      <h2 id="summary-heading">Difficulty</h2>
      <p className={`difficulty-label difficulty-text-${result.difficulty}`} aria-live="polite">
        {LABELS[result.difficulty]}
      </p>
      <DifficultyMeter result={result} />

      <dl className="summary-grid">
        <div>
          <dt>Total XP</dt>
          <dd>{fmt(result.totalXp)}</dd>
        </div>
        <div>
          <dt>Multiplier</dt>
          <dd>×{result.multiplier}</dd>
        </div>
        <div>
          <dt>Adjusted XP</dt>
          <dd>{fmt(result.adjustedXp)}</dd>
        </div>
        <div>
          <dt>XP per character</dt>
          <dd>{fmt(result.xpPerCharacter)}</dd>
        </div>
      </dl>

      <table className="threshold-table">
        <caption>Party XP thresholds</caption>
        <tbody>
          <tr>
            <th scope="row">Easy</th>
            <td>{fmt(thresholds.easy)}</td>
            <th scope="row">Medium</th>
            <td>{fmt(thresholds.medium)}</td>
          </tr>
          <tr>
            <th scope="row">Hard</th>
            <td>{fmt(thresholds.hard)}</td>
            <th scope="row">Deadly</th>
            <td>{fmt(thresholds.deadly)}</td>
          </tr>
        </tbody>
      </table>
      <p className="fine-print">
        Uses the 5e (2014) Dungeon Master’s Guide method: monster XP times a multiplier for the
        number of monsters, compared with the party’s thresholds.
      </p>
    </section>
  )
}
