import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { useRouter } from '../routes/useRouter'

type Variant = 'primary' | 'dark' | 'ghost' | 'outline'

interface BaseProps {
  variant?: Variant
  className?: string
  children: ReactNode
}

type ButtonProps = BaseProps & ButtonHTMLAttributes<HTMLButtonElement>

type LinkProps = BaseProps & {
  to: string
  'aria-label'?: string
  onClick?: () => void
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-[#ff6b00] text-white primary-glow hover:bg-[#e55f00] active:scale-95',
  dark: 'bg-[#1a1c1f] text-white border border-white/10 hover:bg-[#282a2d] active:scale-95',
  ghost: 'text-[#9ca3af] hover:text-white',
  outline: 'border border-white/40 text-white hover:bg-white/10 active:scale-95',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-label-lg text-label-lg transition-all duration-200 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Link({ variant = 'ghost', className = '', children, to, onClick, ...props }: LinkProps) {
  const { navigate } = useRouter()

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return
    }
    event.preventDefault()
    onClick?.()
    navigate(to)
  }

  return (
    <a
      href={to}
      onClick={handleClick}
      className={`inline-flex items-center justify-center font-label-lg text-label-lg transition-all duration-200 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </a>
  )
}
