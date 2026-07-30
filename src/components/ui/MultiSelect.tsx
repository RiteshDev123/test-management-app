import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import type { SelectOption } from '@/types'

interface MultiSelectProps {
  label?: string
  options: SelectOption[]
  value: string[]
  onChange: (value: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
}

export function MultiSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Choose from Drop-down',
  error,
  disabled,
}: MultiSelectProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  const selectedLabels = useMemo(
    () =>
      value
        .map((id) => options.find((o) => o.value === id)?.label)
        .filter(Boolean) as string[],
    [value, options],
  )

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const toggle = (optionValue: string) => {
    if (value.includes(optionValue)) {
      onChange(value.filter((v) => v !== optionValue))
    } else {
      onChange([...value, optionValue])
    }
  }

  const remove = (optionValue: string) => {
    onChange(value.filter((v) => v !== optionValue))
  }

  return (
    <div className={`field ${error ? 'field--error' : ''}`} ref={rootRef}>
      {label ? <span className="field__label">{label}</span> : null}
      <div
        className={`field__control multi-select__trigger ${disabled ? 'is-disabled' : ''}`}
        role="combobox"
        tabIndex={disabled ? -1 : 0}
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={(e) => {
          if (disabled) return
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            setOpen((prev) => !prev)
          }
        }}
      >
        <span className="multi-select__value">
          {selectedLabels.length ? (
            <span className="multi-select__chips">
              {value.slice(0, 2).map((id) => {
                const opt = options.find((o) => o.value === id)
                if (!opt) return null
                return (
                  <span key={id} className="chip chip--sm">
                    {opt.label}
                    <button
                      type="button"
                      className="chip__remove"
                      onClick={(e) => {
                        e.stopPropagation()
                        remove(id)
                      }}
                      aria-label={`Remove ${opt.label}`}
                    >
                      <X size={12} />
                    </button>
                  </span>
                )
              })}
              {value.length > 2 ? (
                <span className="chip chip--sm">+{value.length - 2}</span>
              ) : null}
            </span>
          ) : (
            <span className="multi-select__placeholder">{placeholder}</span>
          )}
        </span>
        <ChevronDown size={16} />
      </div>

      {open && !disabled ? (
        <div className="multi-select__menu" role="listbox">
          {options.length === 0 ? (
            <div className="multi-select__empty">No options available</div>
          ) : (
            options.map((opt) => {
              const selected = value.includes(opt.value)
              return (
                <button
                  key={opt.value}
                  type="button"
                  className={`multi-select__option ${selected ? 'is-selected' : ''}`}
                  onClick={() => toggle(opt.value)}
                >
                  <span>{opt.label}</span>
                  {selected ? <Check size={16} /> : null}
                </button>
              )
            })
          )}
        </div>
      ) : null}
      {error ? <span className="field__error">{error}</span> : null}
    </div>
  )
}
