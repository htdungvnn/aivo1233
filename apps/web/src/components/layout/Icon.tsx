import type { IconName } from './nav-config'

export function Icon({ name, className = 'text-[20px]' }: { name: IconName; className?: string }) {
  return (
    <span aria-hidden="true" className={`material-symbols-outlined ${className}`}>
      {name}
    </span>
  )
}
