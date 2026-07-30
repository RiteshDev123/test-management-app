import { Minus, Plus } from 'lucide-react'

interface NumberStepperProps {
  label: string
  value: number
  onChange: (value: number) => void
  step?: number
  min?: number
  max?: number
  prefixSign?: boolean
}

export function NumberStepper({
  label,
  value,
  onChange,
  step = 1,
  min,
  max,
  prefixSign = false,
}: NumberStepperProps) {
  const clamp = (next: number) => {
    let result = next
    if (typeof min === 'number') result = Math.max(min, result)
    if (typeof max === 'number') result = Math.min(max, result)
    return result
  }

  const display =
    prefixSign && value > 0 ? `+${value}` : prefixSign && value === 0 ? '+0' : String(value)

  return (
    <div className="stepper">
      <span className="stepper__label">{label}</span>
      <div className="stepper__control">
        <button
          type="button"
          className="stepper__btn"
          onClick={() => onChange(clamp(value - step))}
          aria-label={`Decrease ${label}`}
        >
          <Minus size={14} />
        </button>
        <input
          className="stepper__input"
          type="text"
          inputMode="numeric"
          value={display}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^\d-]/g, '')
            onChange(clamp(Number(raw) || 0))
          }}
        />
        <button
          type="button"
          className="stepper__btn"
          onClick={() => onChange(clamp(value + step))}
          aria-label={`Increase ${label}`}
        >
          <Plus size={14} />
        </button>
      </div>
    </div>
  )
}
