import type { Bonus, Monster } from '../types/monster.ts'
import { formatCr } from './format.ts'

/** Ability modifier from a score, as in the Player's Handbook: 10–11 → 0, 8–9 → −1. */
export function abilityModifier(score: number): number {
  return Math.floor((score - 10) / 2)
}

/** "+3", "+0" or "−1" (with a real minus sign, as printed in stat blocks). */
export function formatBonus(value: number): string {
  return value < 0 ? `−${Math.abs(value)}` : `+${value}`
}

export function formatAbility(score: number): string {
  return `${score} (${formatBonus(abilityModifier(score))})`
}

/** Walking speed first and unnamed: "30 ft., climb 30 ft., fly 60 ft. (hover)". */
export function formatSpeed(speed: Record<string, string>): string {
  const { walk, ...others } = speed
  return [walk, ...Object.entries(others).map(([mode, value]) => `${mode} ${value}`)]
    .filter(Boolean)
    .join(', ')
}

/** "darkvision 60 ft., passive Perception 9" — passive Perception always last. */
export function formatSenses(senses: Record<string, string>): string {
  const { 'passive perception': passive, ...others } = senses
  const parts = Object.entries(others).map(([sense, value]) => `${sense} ${value}`)
  if (passive) parts.push(`passive Perception ${passive}`)
  return parts.join(', ')
}

export function formatBonuses(list: Bonus[]): string {
  return list.map((b) => `${b.name} ${formatBonus(b.bonus)}`).join(', ')
}

export function formatArmor(monster: Monster): string {
  return monster.armorNote
    ? `${monster.armorClass} (${monster.armorNote})`
    : `${monster.armorClass}`
}

export function formatHitPoints(monster: Monster): string {
  return `${monster.hitPoints} (${monster.hitDice.replace(/([+-])/g, ' $1 ')})`
}

export function formatChallenge(monster: Monster): string {
  return `${formatCr(monster.challengeRating)} (${monster.xp.toLocaleString('en-US')} XP)`
}

export type TextBlock = { kind: 'paragraph'; text: string } | { kind: 'list'; items: string[] }

/** Splits SRD descriptions into paragraphs and "- " bullet lists (used by spellcasting). */
export function parseDescription(desc: string): TextBlock[] {
  const blocks: TextBlock[] = []
  for (const line of desc.split('\n').map((l) => l.trim())) {
    if (!line) continue
    if (line.startsWith('- ')) {
      const last = blocks.at(-1)
      if (last?.kind === 'list') last.items.push(line.slice(2))
      else blocks.push({ kind: 'list', items: [line.slice(2)] })
    } else {
      blocks.push({ kind: 'paragraph', text: line })
    }
  }
  return blocks
}
