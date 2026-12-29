import { useState } from 'react'
import { Icon } from './Icon'
import type { IconName } from './nav-config'

export interface HeaderAction {
  label: string
  icon: IconName
  onClick?: () => void
  'aria-label'?: string
}

export interface AppHeaderProps {
  title: string
  subtitle?: string
  dateRangeLabel?: string
  onDateRangeClick?: () => void
  userName?: string
  avatarUrl?: string
  onAvatarClick?: () => void
  actions?: HeaderAction[]
  onMenuClick?: () => void
  onToggleTheme?: () => void
  className?: string
}

export function AppHeader({
  title,
  subtitle,
  dateRangeLabel = 'Date Range',
  onDateRangeClick,
  userName = 'Alex',
  avatarUrl,
  onAvatarClick,
  actions,
  onMenuClick,
  onToggleTheme,
  className = '',
}: AppHeaderProps) {
  const [dateRangeSelected, setDateRangeSelected] = useState(false)
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))

  const handleDateRange = () => {
    setDateRangeSelected((selected) => !selected)
    onDateRangeClick?.()
  }

  const handleDefaultThemeToggle = () => {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    setDark(next)
  }

  return (
    <header
      className={`border-b border-outline-variant bg-surface flex justify-between items-center w-full px-6 py-4 shrink-0 gap-4 ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        {onMenuClick && (
          <button
            type="button"
            aria-label="Open navigation"
            onClick={onMenuClick}
            className="lg:hidden p-2 -ml-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <Icon name="menu" className="text-[22px]" />
          </button>
        )}
        <div className="flex flex-col min-w-0">
          <h1 className="font-headline-md text-headline-md font-bold text-on-surface truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="font-body-sm text-body-sm text-on-surface-variant truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          aria-pressed={dateRangeSelected}
          onClick={handleDateRange}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-container-high transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container ${
            dateRangeSelected ? 'bg-surface-container-high' : 'bg-surface-container-low'
          }`}
        >
          <Icon name="calendar_today" className="text-[18px] text-primary-container" />
          <span className="font-label-lg text-label-lg">{dateRangeLabel}</span>
        </button>

        {actions?.map((action) => (
          <button
            key={action.label}
            type="button"
            aria-label={action['aria-label'] ?? action.label}
            onClick={action.onClick}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <Icon name={action.icon} className="text-[22px]" />
          </button>
        ))}

        {onToggleTheme ? (
          <button
            type="button"
            aria-label="Toggle Theme"
            aria-pressed={!dark}
            onClick={onToggleTheme}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <Icon name={dark ? 'dark_mode' : 'light_mode'} className="text-[22px]" />
          </button>
        ) : (
          <button
            type="button"
            aria-label="Toggle Theme"
            aria-pressed={!dark}
            onClick={handleDefaultThemeToggle}
            className="p-2 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-all duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
          >
            <Icon name={dark ? 'dark_mode' : 'light_mode'} className="text-[22px]" />
          </button>
        )}

        <button
          type="button"
          aria-label={`${userName} user avatar`}
          onClick={onAvatarClick}
          className="w-9 h-9 rounded-full bg-surface-container-high border border-outline-variant flex items-center justify-center text-on-surface hover:border-primary-container transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        >
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt=""
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <Icon name="account_circle" className="text-[22px] text-on-surface-variant" />
          )}
        </button>
      </div>
    </header>
  )
}
