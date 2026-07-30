import { forwardRef, type TextareaHTMLAttributes } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className = '', ...rest }, ref) => {
    const inputId = id || rest.name
    return (
      <label className={`field ${error ? 'field--error' : ''} ${className}`}>
        {label ? <span className="field__label">{label}</span> : null}
        <textarea ref={ref} id={inputId} className="field__control field__control--textarea" {...rest} />
        {error ? <span className="field__error">{error}</span> : null}
      </label>
    )
  },
)

Textarea.displayName = 'Textarea'
