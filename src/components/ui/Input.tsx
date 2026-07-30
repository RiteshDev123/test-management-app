import { forwardRef, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className = '', ...rest }, ref) => {
    const inputId = id || rest.name
    return (
      <label className={`field ${error ? 'field--error' : ''} ${className}`}>
        {label ? <span className="field__label">{label}</span> : null}
        <input ref={ref} id={inputId} className="field__control" {...rest} />
        {error ? <span className="field__error">{error}</span> : null}
        {!error && hint ? <span className="field__hint">{hint}</span> : null}
      </label>
    )
  },
)

Input.displayName = 'Input'
