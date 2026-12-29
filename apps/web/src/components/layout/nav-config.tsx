import type { ReactNode } from 'react'

export type IconName =
  | 'dashboard'
  | 'fitness_center'
  | 'restaurant'
  | 'self_improvement'
  | 'flag'
  | 'assessment'
  | 'settings'
  | 'account_circle'
  | 'calendar_today'
  | 'notifications'
  | 'dark_mode'
  | 'light_mode'
  | 'menu'
  | 'close'

export interface NavItem {
  label: string
  icon: IconName
  href: string
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', icon: 'dashboard', href: '/dashboard' },
  { label: 'Fitness', icon: 'fitness_center', href: '/fitness' },
  { label: 'Nutrition', icon: 'restaurant', href: '/nutrition' },
  { label: 'Wellness', icon: 'self_improvement', href: '/wellness' },
  { label: 'Goals', icon: 'flag', href: '/goals' },
  { label: 'Reports', icon: 'assessment', href: '/reports' },
]

export const SECONDARY_NAV_ITEMS: NavItem[] = [
  { label: 'Settings', icon: 'settings', href: '/settings' },
]

export interface NavLinkRendererProps extends NavItem {
  active: boolean
  className: string
  children: ReactNode
}

export type NavLinkRenderer = (props: NavLinkRendererProps) => ReactNode

export type AppLinkRenderer = (props: {
  href: string
  className: string
  'aria-label'?: string
  children: ReactNode
}) => ReactNode
