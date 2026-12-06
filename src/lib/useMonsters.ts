import { useEffect, useState } from 'react'
import type { Monster } from '../types/monster.ts'

type State =
  | { status: 'loading' }
  | { status: 'error'; error: Error }
  | { status: 'success'; monsters: Monster[] }

let cache: Promise<Monster[]> | null = null

/** Loads the dataset once per page load and shares it between pages. */
export function loadMonsters(): Promise<Monster[]> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/monsters.json`).then((res) => {
    if (!res.ok) throw new Error(`Could not load monsters (${res.status})`)
    return res.json() as Promise<Monster[]>
  })
  cache.catch(() => {
    cache = null // allow a retry after a failed request
  })
  return cache
}

export function resetMonsterCache() {
  cache = null
}

export function useMonsters(): State & { retry: () => void } {
  const [state, setState] = useState<State>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    loadMonsters().then(
      (monsters) => active && setState({ status: 'success', monsters }),
      (error: Error) => active && setState({ status: 'error', error }),
    )
    return () => {
      active = false
    }
  }, [attempt])

  return {
    ...state,
    retry: () => {
      setState({ status: 'loading' })
      setAttempt((n) => n + 1)
    },
  }
}
