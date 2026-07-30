import { forwardRef, type SelectHTMLAttributes } from 'react'
import type { SelectOption } from '@/types'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: SelectOption[]
  placeholder?: string
  allowEmpty?: boolean
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      error,
      options,
      placeholder = 'Choose from Drop-down',
      allowEmpty = true,
      id,
      className = '',
      ...rest
    },
    ref,
  ) => {
    const inputId = id || rest.name
    return (
      <label className={`field ${error ? 'field--error' : ''} ${className}`}>
        {label ? <span className="field__label">{label}</span> : null}
        <div className="field__select-wrap">
          <select ref={ref} id={inputId} className="field__control field__control--select" {...rest}>
            {allowEmpty ? <option value="">{placeholder}</option> : null}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        {error ? <span className="field__error">{error}</span> : null}
      </label>
    )
  },
)

Select.displayName = 'Select'
