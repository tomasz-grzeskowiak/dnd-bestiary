import type { ReactNode } from 'react'
import { formatType } from '../lib/format.ts'
import {
  formatAbility,
  formatArmor,
  formatBonus,
  formatBonuses,
  formatChallenge,
  formatHitPoints,
  formatSenses,
  formatSpeed,
  parseDescription,
} from '../lib/statblock.ts'
import { ABILITIES, type Monster, type NamedText } from '../types/monster.ts'

function Rule() {
  return (
    <svg className="sb-rule" viewBox="0 0 400 6" preserveAspectRatio="none" aria-hidden="true">
      <polygon points="0,0 400,3 0,6" />
    </svg>
  )
}

function Line({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="sb-line">
      <strong>{label}</strong> {children}
    </p>
  )
}

/** A single trait or action: bold-italic name, then its description. */
function Entry({ item }: { item: NamedText }) {
  const [first, ...rest] = parseDescription(item.desc)
  return (
    <div className="sb-entry">
      <p>
        <strong>
          <em>{item.name}.</em>
        </strong>{' '}
        {first?.kind === 'paragraph' ? first.text : null}
      </p>
      {[...(first?.kind === 'list' ? [first] : []), ...rest].map((block, i) =>
        block.kind === 'paragraph' ? (
          <p key={i}>{block.text}</p>
        ) : (
          <ul key={i}>
            {block.items.map((li) => (
              <li key={li}>{li}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  )
}

function Section({ title, items }: { title?: string; items: NamedText[] }) {
  if (items.length === 0) return null
  return (
    <section className="sb-section">
      {title && <h2 className="sb-heading">{title}</h2>}
      {items.map((item) => (
        <Entry key={item.name} item={item} />
      ))}
    </section>
  )
}

const join = (list: string[]) => list.join(', ')

export default function StatBlock({ monster }: { monster: Monster }) {
  return (
    <article className="stat-block" aria-labelledby="monster-name">
      <header>
        <h1 id="monster-name" className="sb-name">
          {monster.name}
        </h1>
        <p className="sb-meta">
          {monster.size} {formatType(monster.type, monster.subtype).toLowerCase()},{' '}
          {monster.alignment}
        </p>
      </header>

      <Rule />
      <div className="sb-red">
        <Line label="Armor Class">{formatArmor(monster)}</Line>
        <Line label="Hit Points">{formatHitPoints(monster)}</Line>
        <Line label="Speed">{formatSpeed(monster.speed)}</Line>
      </div>

      <Rule />
      <dl className="sb-abilities">
        {ABILITIES.map((ability) => (
          <div key={ability}>
            <dt>{ability.toUpperCase()}</dt>
            <dd>{formatAbility(monster.abilities[ability])}</dd>
          </div>
        ))}
      </dl>

      <Rule />
      <div className="sb-red">
        {monster.savingThrows.length > 0 && (
          <Line label="Saving Throws">{formatBonuses(monster.savingThrows)}</Line>
        )}
        {monster.skills.length > 0 && <Line label="Skills">{formatBonuses(monster.skills)}</Line>}
        {monster.damageVulnerabilities.length > 0 && (
          <Line label="Damage Vulnerabilities">{join(monster.damageVulnerabilities)}</Line>
        )}
        {monster.damageResistances.length > 0 && (
          <Line label="Damage Resistances">{join(monster.damageResistances)}</Line>
        )}
        {monster.damageImmunities.length > 0 && (
          <Line label="Damage Immunities">{join(monster.damageImmunities)}</Line>
        )}
        {monster.conditionImmunities.length > 0 && (
          <Line label="Condition Immunities">
            {join(monster.conditionImmunities).toLowerCase()}
          </Line>
        )}
        <Line label="Senses">{formatSenses(monster.senses)}</Line>
        <Line label="Languages">{monster.languages || '—'}</Line>
        <div className="sb-split">
          <Line label="Challenge">{formatChallenge(monster)}</Line>
          <Line label="Proficiency Bonus">{formatBonus(monster.proficiencyBonus)}</Line>
        </div>
      </div>

      <Rule />
      <Section items={monster.traits} />
      <Section title="Actions" items={monster.actions} />
      <Section title="Reactions" items={monster.reactions} />
      <Section title="Legendary Actions" items={monster.legendaryActions} />
    </article>
  )
}
