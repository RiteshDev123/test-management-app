import type { ReactNode } from 'react'

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  )
}

interface AlertProps {
  type?: 'error' | 'success' | 'info'
  children: ReactNode
}

export function Alert({ type = 'info', children }: AlertProps) {
  return <div className={`alert alert--${type}`}>{children}</div>
}
