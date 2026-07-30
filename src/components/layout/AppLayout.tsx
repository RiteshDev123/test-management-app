import { useState, type ReactNode } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

interface AppLayoutProps {
  children: ReactNode
  breadcrumbs?: string[]
  actions?: ReactNode
  aside?: ReactNode
}

export function AppLayout({
  children,
  breadcrumbs,
  actions,
  aside,
}: AppLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className={`app-shell ${aside ? 'app-shell--with-aside' : ''}`}>
      <Sidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
      {aside ? <div className="app-aside">{aside}</div> : null}
      <div className="app-main">
        <Topbar
          breadcrumbs={breadcrumbs}
          showMenuButton
          onMenuClick={() => setMobileOpen(true)}
          actions={actions}
        />
        <main className="app-content">{children}</main>
      </div>
    </div>
  )
}
