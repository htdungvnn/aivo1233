import type { ReactNode } from 'react'
import { Icon } from './Icon'
import {
  PRIMARY_NAV_ITEMS,
  SECONDARY_NAV_ITEMS,
  type AppLinkRenderer,
  type NavItem,
  type NavLinkRenderer,
} from './nav-config'

export interface SidebarProps {
  activeHref?: string
  userLabel?: string
  onNavigate?: (href: string) => void
  renderNavLink?: NavLinkRenderer
  renderLink?: AppLinkRenderer
  className?: string
  children?: ReactNode
}

const BASE_LINK =
  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container'
const ACTIVE_LINK = 'bg-secondary-container text-primary font-semibold'
const IDLE_LINK =
  'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'

export function Sidebar({
  activeHref = '/dashboard',
  userLabel = 'Alex (alex@aivo.health)',
  onNavigate,
  renderNavLink,
  renderLink,
  className = '',
  children,
}: SidebarProps) {
  const handleNavigate = (href: string) => onNavigate?.(href)

  const renderNavItem = (item: NavItem) => {
    const active = item.href === activeHref
    const linkClassName = `${BASE_LINK} ${active ? ACTIVE_LINK : IDLE_LINK}`
    const content = (
      <>
        <Icon name={item.icon} />
        <span className="font-label-lg text-label-lg truncate">{item.label}</span>
      </>
    )

    if (renderNavLink) {
      return (
        <li key={item.href}>
          {renderNavLink({ ...item, active, className: linkClassName, children: content })}
        </li>
      )
    }

    if (renderLink) {
      return (
        <li key={item.href}>
          {renderLink({
            href: item.href,
            className: linkClassName,
            'aria-label': item.label,
            children: content,
          })}
        </li>
      )
    }

    return (
      <li key={item.href}>
        <a
          href={item.href}
          aria-current={active ? 'page' : undefined}
          className={linkClassName}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            handleNavigate(item.href)
          }}
        >
          {content}
        </a>
      </li>
    )
  }

  const renderFooterItem = (item: NavItem, content: ReactNode, ariaLabel: string) => {
    if (renderLink) {
      return (
        <li key={item.href}>
          {renderLink({ href: item.href, className: `${BASE_LINK} ${IDLE_LINK}`, 'aria-label': ariaLabel, children: content })}
        </li>
      )
    }
    return (
      <li key={item.href}>
        <a
          href={item.href}
          aria-label={ariaLabel}
          className={`${BASE_LINK} ${IDLE_LINK}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
            event.preventDefault()
            handleNavigate(item.href)
          }}
        >
          {content}
        </a>
      </li>
    )
  }

  return (
    <aside
      aria-label="Sidebar"
      className={`h-screen w-64 shrink-0 border-r border-outline-variant bg-surface-container-low flex flex-col justify-between p-4 ${className}`}
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-3 px-2 pt-1">
          <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center shrink-0">
            <span className="font-headline-sm text-headline-sm font-bold text-on-surface">A</span>
          </div>
          <div className="flex flex-col">
            <span className="font-headline-md text-headline-md font-bold text-on-surface leading-none">
              AIVO
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant mt-0.5">
              Health Intelligence
            </span>
          </div>
        </div>

        <nav aria-label="Main Navigation">
          <ul className="flex flex-col gap-1">{PRIMARY_NAV_ITEMS.map(renderNavItem)}</ul>
        </nav>
      </div>

      <div className="flex flex-col gap-1 pt-4 border-t border-outline-variant">
        <ul className="flex flex-col gap-1">
          {SECONDARY_NAV_ITEMS.map((item) =>
            renderFooterItem(
              item,
              <>
                <Icon name={item.icon} />
                <span className="font-label-lg text-label-lg">{item.label}</span>
              </>,
              item.label,
            ),
          )}
          {renderFooterItem(
            { label: userLabel, icon: 'account_circle', href: '/profile' },
            <>
              <Icon name="account_circle" />
              <span className="font-body-sm text-body-sm truncate">{userLabel}</span>
            </>,
            `Account: ${userLabel}`,
          )}
        </ul>
        {children}
      </div>
    </aside>
  )
}
