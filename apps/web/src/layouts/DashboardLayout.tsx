import type { ReactNode } from 'react'
import {
  CommonLayout,
  type AppHeaderProps,
  type SidebarProps,
} from '../components/layout'
import { useRouter } from '../routes/useRouter'

export interface DashboardLayoutProps {
  title?: string
  subtitle?: string
  activeHref?: string
  header?: Partial<AppHeaderProps>
  sidebar?: Partial<SidebarProps>
  children?: ReactNode
}

const TITLES: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Your Health Overview' },
  '/fitness': { title: 'Fitness', subtitle: 'Your Training Overview' },
  '/nutrition': { title: 'Nutrition', subtitle: 'Your Meal Plan & Macros' },
  '/wellness': { title: 'Wellness', subtitle: 'Recovery & Daily Habits' },
  '/goals': { title: 'Goals', subtitle: 'Targets & Progress' },
  '/reports': { title: 'Reports', subtitle: 'Trends & Insights' },
  '/settings': { title: 'Settings', subtitle: 'Preferences & Account' },
  '/profile': { title: 'Profile', subtitle: 'Account Details' },
}

export function DashboardLayout({
  title,
  subtitle,
  activeHref,
  header,
  sidebar,
  children,
}: DashboardLayoutProps) {
  const { pathname, navigate } = useRouter()
  const current = activeHref ?? pathname
  const labels = TITLES[current] ?? TITLES['/dashboard']

  return (
    <CommonLayout
      title={title ?? labels.title}
      subtitle={subtitle ?? labels.subtitle}
      activeHref={current}
      onNavigate={navigate}
      renderNavLink={({ href, active, className, children: content }) => (
        <a
          href={href}
          aria-current={active ? 'page' : undefined}
          className={className}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            navigate(href)
          }}
        >
          {content}
        </a>
      )}
      renderLink={({ href, className, children: content, ...props }) => (
        <a
          href={href}
          className={className}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            navigate(href)
          }}
          {...props}
        >
          {content}
        </a>
      )}
      header={header}
      sidebar={sidebar}
    >
      {children}
    </CommonLayout>
  )
}
