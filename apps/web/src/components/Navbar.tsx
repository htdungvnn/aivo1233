import { useState } from 'react'
import { Link } from './Button'

const NAV_LINKS = [
  { label: 'Features', href: '/#features' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'AI Coach', href: '/#ai-coach' },
  { label: 'Nutrition', href: '/#nutrition' },
  { label: 'FAQ', href: '/#faq' },
]

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full bg-[#111317]/80 backdrop-blur-md border-b border-white/10">
      <div className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
          <Link to="/" className="font-headline-sm text-headline-sm font-bold text-white tracking-tight gap-2">
            <img src="/favicon.svg" alt="" width="32" height="32" className="w-8 h-8 rounded-lg" />
            <span>AIVO</span>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className="font-label-lg text-label-lg text-[#9ca3af] hover:text-[#ff6b00] transition-colors duration-200"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="hidden md:inline-flex items-center justify-center px-4 py-2 rounded-full font-label-lg text-label-lg text-[#9ca3af] hover:text-white transition-colors duration-200"
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#ff6b00] text-white font-label-lg text-label-lg primary-glow hover:bg-[#e55f00] active:scale-95 transition-all duration-200"
            >
              Get Started
            </Link>
            <button
              aria-expanded={menuOpen}
              aria-label="Toggle Menu"
              className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-white hover:bg-[#1a1c1f] transition-colors"
              onClick={() => setMenuOpen((open) => !open)}
              type="button"
            >
              <span className="material-symbols-outlined">menu</span>
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-[#1a1c1f] border-t border-white/10 px-6 py-4 space-y-3 shadow-md">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                onClick={() => setMenuOpen(false)}
                className="block py-2 font-label-lg text-label-lg text-[#9ca3af] hover:text-[#ff6b00]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-2 flex items-center gap-3">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-[#111317] border border-white/10 text-white font-label-lg text-label-lg"
              >
                Sign In
              </Link>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-[#ff6b00] text-white font-label-lg text-label-lg"
              >
                Get Started
              </Link>
            </div>
          </div>
      )}
    </header>
  )
}
