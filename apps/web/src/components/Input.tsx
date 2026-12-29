import type { InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean
}

export function Input({ invalid = false, className = '', ...props }: InputProps) {
  const borderClass = invalid
    ? 'border-error'
    : 'border-surface-variant focus:border-primary-container'

  return (
    <input
      className={`w-full px-4 py-3 bg-surface-container-lowest border rounded-lg font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:ring-0 transition-colors duration-200 ${borderClass} ${className}`}
      {...props}
    />
  )
}
