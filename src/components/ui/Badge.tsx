import type { ReactNode } from 'react'

interface BadgeProps {
  children: ReactNode
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'muted' | 'info' | 'tag'
  className?: string
}

export function Badge({
  children,
  variant = 'muted',
  className = '',
}: BadgeProps) {
  return <span className={`badge badge--${variant} ${className}`}>{children}</span>
}
