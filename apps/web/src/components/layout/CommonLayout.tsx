import { useState, type ReactNode } from 'react'
import { AppHeader, type AppHeaderProps } from './AppHeader'
import { Icon } from './Icon'
import type { AppLinkRenderer, NavLinkRenderer } from './nav-config'
import { Sidebar, type SidebarProps } from './Sidebar'

export interface CommonLayoutProps {
  title?: string
  subtitle?: string
  activeHref?: string
  userLabel?: string
  userName?: string
  header?: Partial<AppHeaderProps>
  sidebar?: Partial<SidebarProps>
  renderNavLink?: NavLinkRenderer
  renderLink?: AppLinkRenderer
  onNavigate?: (href: string) => void
  children?: ReactNode
  className?: string
}

export function CommonLayout({
  title = 'Dashboard',
  subtitle = 'Your Health Overview',
  activeHref = '/dashboard',
  userLabel = 'Alex (alex@aivo.health)',
  userName = 'Alex',
  header,
  sidebar,
  renderNavLink,
  renderLink,
  onNavigate,
  children,
  className = '',
}: CommonLayoutProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const handleNavigate = (href: string) => {
    setMobileNavOpen(false)
    onNavigate?.(href)
  }

  return (
    <div className={`h-screen w-full flex overflow-hidden bg-background text-on-background ${className}`}>
      <Sidebar
        activeHref={activeHref}
        userLabel={userLabel}
        onNavigate={handleNavigate}
        renderNavLink={renderNavLink}
        renderLink={renderLink}
        className="hidden lg:flex"
        {...sidebar}
      />

      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full">
            <Sidebar
              activeHref={activeHref}
              userLabel={userLabel}
              onNavigate={handleNavigate}
              renderNavLink={renderNavLink}
              renderLink={renderLink}
              className="flex"
              {...sidebar}
            >
              <button
                type="button"
                aria-label="Close navigation"
                onClick={() => setMobileNavOpen(false)}
                className="absolute top-4 right-4 p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
              >
                <Icon name="close" className="text-[20px]" />
              </button>
            </Sidebar>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-background">
        <AppHeader
          title={title}
          subtitle={subtitle}
          userName={userName}
          onMenuClick={() => setMobileNavOpen(true)}
          {...header}
        />
        <main className="flex-1 p-6 overflow-y-auto">
          {children ?? (
            <div className="w-full h-full rounded-xl border-2 border-dashed border-outline-variant bg-surface-container-lowest/40 flex items-center justify-center">
              <p className="font-body-md text-body-md text-on-surface-variant">
                Common Layout — Content Area
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default CommonLayout
