interface Props {
  label: string
  value: number
  min?: number
  max?: number
  onChange: (value: number) => void
}

/** A number with − and + buttons; the label is for screen readers. */
export default function Stepper({ label, value, min = 0, max = 99, onChange }: Props) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="Decrease"
        disabled={value <= min}
        onClick={() => onChange(value - 1)}
      >
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button
        type="button"
        aria-label="Increase"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        +
      </button>
    </span>
  )
}
