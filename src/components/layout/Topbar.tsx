import { Bell, ChevronDown, LogOut, Menu, X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Logo } from './Logo'
import { Button } from '@/components/ui'

interface TopbarProps {
  breadcrumbs?: string[]
  onMenuClick?: () => void
  showMenuButton?: boolean
  actions?: ReactNode
}

export function Topbar({
  breadcrumbs = [],
  onMenuClick,
  showMenuButton = false,
  actions,
}: TopbarProps) {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const displayName = user?.name || user?.userId || 'User'
  const role = (user?.role as string) || 'Admin'

  return (
    <header className="topbar">
      <div className="topbar__left">
        {showMenuButton ? (
          <button type="button" className="icon-btn" onClick={onMenuClick} aria-label="Open menu">
            <Menu size={20} />
          </button>
        ) : null}
        {breadcrumbs.length ? (
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb}-${index}`}>
                {index > 0 ? <span className="breadcrumbs__sep">/</span> : null}
                <span className={index === breadcrumbs.length - 1 ? 'is-active' : ''}>
                  {crumb}
                </span>
              </span>
            ))}
          </nav>
        ) : (
          <Logo />
        )}
      </div>

      <div className="topbar__right">
        {actions}
        <button type="button" className="icon-btn icon-btn--notify" aria-label="Notifications">
          <Bell size={18} />
          <span className="icon-btn__dot" />
        </button>

        <div className="user-menu">
          <button
            type="button"
            className="user-menu__trigger"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span className="user-menu__avatar" aria-hidden>
              {String(displayName).charAt(0).toUpperCase()}
            </span>
            <span className="user-menu__meta">
              <strong>{displayName}</strong>
              <small>{role}</small>
            </span>
            <ChevronDown size={16} />
          </button>
          {menuOpen ? (
            <div className="user-menu__dropdown">
              <Button variant="ghost" size="sm" onClick={logout} fullWidth>
                <LogOut size={16} /> Logout
              </Button>
            </div>
          ) : null}
        </div>

        {menuOpen ? (
          <button
            type="button"
            className="user-menu__backdrop"
            aria-label="Close user menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={1} />
          </button>
        ) : null}
      </div>
    </header>
  )
}
