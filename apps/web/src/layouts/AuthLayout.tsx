import type { ReactNode } from 'react'
import { Link } from '../components/Button'

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col justify-between antialiased selection:bg-primary-container selection:text-on-surface">
      <header className="w-full bg-surface dark:bg-surface">
        <div className="flex justify-between items-center w-full px-6 md:px-12 py-6 max-w-7xl mx-auto">
          <Link to="/" className="inline-flex items-center focus:outline-none" aria-label="AIVO Health Intelligence">
            <img alt="AIVO Health Intelligence" className="h-8 w-auto object-contain" src="/logo.svg" />
          </Link>
          <Link
            to="/#faq"
            className="font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors duration-200"
          >
            Support
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">{children}</main>

      <footer className="w-full bg-surface dark:bg-surface">
        <div className="flex flex-col md:flex-row justify-between items-center w-full px-6 md:px-12 py-6 max-w-7xl mx-auto gap-4">
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            © 2025 AIVO Health Intelligence. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/#faq"
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-200"
            >
              Privacy Policy
            </Link>
            <Link
              to="/#faq"
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-200"
            >
              Terms of Service
            </Link>
            <Link
              to="/#faq"
              className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface transition-colors duration-200"
            >
              Help Center
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
