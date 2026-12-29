import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { RouterContext } from './router-context'

function normalizePath(path: string): string {
  const [pathname] = path.split(/[?#]/)
  if (!pathname || pathname === '/') return '/'
  return pathname.replace(/\/+$/, '')
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [pathname, setPathname] = useState(() => normalizePath(window.location.pathname))

  useEffect(() => {
    const onPopState = () => setPathname(normalizePath(window.location.pathname))
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const navigate = useCallback((to: string) => {
    const url = new URL(to, window.location.origin)
    const nextPath = normalizePath(url.pathname)
    const nextHref = `${nextPath}${url.search}${url.hash}`

    if (nextPath !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', nextHref)
      setPathname(nextPath)
    } else if (url.hash) {
      window.history.pushState({}, '', nextHref)
    }

    if (url.hash) {
      const target = document.querySelector(url.hash)
      target?.scrollIntoView({ behavior: 'smooth' })
    } else {
      window.scrollTo({ top: 0 })
    }
  }, [])

  const value = useMemo(() => ({ pathname, navigate }), [pathname, navigate])
  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}
