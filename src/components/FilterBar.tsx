import { CR_STEPS, DEFAULT_FILTERS, SORTS, type Filters, type Sort } from '../lib/filters.ts'
import { capitalize, formatCr } from '../lib/format.ts'
import { SIZES, type Size } from '../types/monster.ts'

interface Props {
  filters: Filters
  types: string[]
  onChange: (next: Filters) => void
}

const crValue = (cr: number | null) => (cr === null ? '' : String(cr))
const parseCr = (value: string) => (value === '' ? null : Number(value))

export default function FilterBar({ filters, types, onChange }: Props) {
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) =>
    onChange({ ...filters, [key]: value })

  const isDefault = JSON.stringify(filters) === JSON.stringify(DEFAULT_FILTERS)

  return (
    <form className="filter-bar" role="search" onSubmit={(e) => e.preventDefault()}>
      <label className="field field-search">
        <span>Search</span>
        <input
          type="search"
          placeholder="Owlbear, dragon, lich…"
          value={filters.q}
          onChange={(e) => set('q', e.target.value)}
        />
      </label>

      <label className="field">
        <span>Type</span>
        <select value={filters.type} onChange={(e) => set('type', e.target.value)}>
          <option value="">Any type</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {capitalize(t)}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Size</span>
        <select value={filters.size} onChange={(e) => set('size', e.target.value as Size | '')}>
          <option value="">Any size</option>
          {SIZES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>

      <label className="field field-cr">
        <span>CR from</span>
        <select
          value={crValue(filters.crMin)}
          onChange={(e) => set('crMin', parseCr(e.target.value))}
        >
          <option value="">Any</option>
          {CR_STEPS.map((cr) => (
            <option key={cr} value={cr}>
              {formatCr(cr)}
            </option>
          ))}
        </select>
      </label>

      <label className="field field-cr">
        <span>CR to</span>
        <select
          value={crValue(filters.crMax)}
          onChange={(e) => set('crMax', parseCr(e.target.value))}
        >
          <option value="">Any</option>
          {CR_STEPS.map((cr) => (
            <option key={cr} value={cr}>
              {formatCr(cr)}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span>Sort by</span>
        <select value={filters.sort} onChange={(e) => set('sort', e.target.value as Sort)}>
          {Object.entries(SORTS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        className="button-ghost"
        disabled={isDefault}
        onClick={() => onChange(DEFAULT_FILTERS)}
      >
        Clear filters
      </button>
    </form>
  )
}
