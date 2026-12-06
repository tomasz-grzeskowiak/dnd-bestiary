import {
  addMonster,
  parseMonsters,
  parseParty,
  serializeMonsters,
  serializeParty,
  type EncounterEntry,
  type PartyGroup,
} from './encounter.ts'

const KEY = 'bestiary.encounter'

export interface EncounterState {
  party: PartyGroup[]
  monsters: EncounterEntry[]
}

export function encounterFromParams(params: URLSearchParams, known?: Set<string>): EncounterState {
  return { party: parseParty(params.get('party')), monsters: parseMonsters(params.get('m'), known) }
}

export function encounterToParams({ party, monsters }: EncounterState): URLSearchParams {
  const params = new URLSearchParams({ party: serializeParty(party) })
  if (monsters.length) params.set('m', serializeMonsters(monsters))
  return params
}

/** The last encounter, so it survives leaving the page. Storage can be unavailable: fail quietly. */
export function loadSavedEncounter(): URLSearchParams | null {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? new URLSearchParams(saved) : null
  } catch {
    return null
  }
}

export function saveEncounter(params: URLSearchParams) {
  try {
    localStorage.setItem(KEY, params.toString())
  } catch {
    // Private mode or blocked storage: the URL still holds the encounter.
  }
}

/** Adds a monster to the saved encounter and returns the new query string. */
export function addToSavedEncounter(slug: string): URLSearchParams {
  const current = encounterFromParams(loadSavedEncounter() ?? new URLSearchParams())
  const params = encounterToParams({ ...current, monsters: addMonster(current.monsters, slug) })
  saveEncounter(params)
  return params
}
