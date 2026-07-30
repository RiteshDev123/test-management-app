interface RadioOption {
  value: string
  label: string
}

interface RadioGroupProps {
  label?: string
  name: string
  options: RadioOption[]
  value: string
  onChange: (value: string) => void
  error?: string
  direction?: 'row' | 'column' | 'grid'
}

export function RadioGroup({
  label,
  name,
  options,
  value,
  onChange,
  error,
  direction = 'row',
}: RadioGroupProps) {
  return (
    <div
      className={`field radio-group radio-group--${direction} ${error ? 'field--error' : ''}`}
      role="radiogroup"
      aria-label={label}
    >
      {label ? <span className="field__label">{label}</span> : null}
      <div className="radio-group__options">
        {options.map((opt) => (
          <label key={opt.value} className="radio">
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
            />
            <span className="radio__mark" />
            <span className="radio__label">{opt.label}</span>
          </label>
        ))}
      </div>
      {error ? <span className="field__error">{error}</span> : null}
    </div>
  )
}
