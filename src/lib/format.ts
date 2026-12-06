const FRACTIONS: Record<number, string> = { 0.125: '1/8', 0.25: '1/4', 0.5: '1/2' }

/** Challenge rating as written in the books: 0.125 → "1/8". */
export function formatCr(cr: number): string {
  return FRACTIONS[cr] ?? String(cr)
}

/** "swarm of Tiny beasts" → "Swarm of tiny beasts", "humanoid" → "Humanoid". */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase()
}

export function formatType(type: string, subtype?: string): string {
  return subtype ? `${capitalize(type)} (${subtype})` : capitalize(type)
}

/** Colour band for the CR badge: trivial, low, mid, high, epic. */
export function crTier(cr: number): string {
  if (cr < 1) return 'trivial'
  if (cr <= 4) return 'low'
  if (cr <= 10) return 'mid'
  if (cr <= 16) return 'high'
  return 'epic'
}
