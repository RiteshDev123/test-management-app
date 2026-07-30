import { NavLink, useLocation } from 'react-router-dom'
import { Gauge, ListChecks, FilePlus2, X } from 'lucide-react'
import { Logo } from './Logo'
import { ROUTES } from '@/utils/constants'

interface SidebarProps {
  open?: boolean
  onClose?: () => void
}

export function Sidebar({ open = false, onClose }: SidebarProps) {
  const location = useLocation()
  const isTestCreation =
    location.pathname.startsWith('/tests/') || location.pathname === ROUTES.CREATE_TEST

  const links = [
    {
      to: ROUTES.DASHBOARD,
      label: 'Dashboard',
      icon: Gauge,
      active: location.pathname === ROUTES.DASHBOARD,
    },
    {
      to: ROUTES.CREATE_TEST,
      label: 'Test Creation',
      icon: FilePlus2,
      active: isTestCreation,
    },
    {
      to: ROUTES.DASHBOARD,
      label: 'Test Tracking',
      icon: ListChecks,
      active: false,
    },
  ]

  return (
    <>
      <div
        className={`sidebar-backdrop ${open ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sidebar__header">
          <Logo />
          <button
            type="button"
            className="icon-btn sidebar__close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>
        <nav className="sidebar__nav">
          {links.map((link) => {
            const Icon = link.icon
            return (
              <NavLink
                key={link.label}
                to={link.to}
                className={`sidebar__link ${link.active ? 'is-active' : ''}`}
                onClick={onClose}
              >
                <Icon size={18} />
                <span>{link.label}</span>
              </NavLink>
            )
          })}
        </nav>
      </aside>
    </>
  )
}
