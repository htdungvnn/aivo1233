import { DashboardLayout } from '../layouts/DashboardLayout'
import { LandingPage } from '../pages/LandingPage'
import { LoginPage } from '../pages/LoginPage'
import { RouterProvider } from './router'
import { useRouter as useRouterState } from './useRouter'

function RouteView() {
  const { pathname } = useRouterState()

  switch (pathname) {
    case '/login':
      return <LoginPage />
    case '/':
      return <LandingPage />
    case '/dashboard':
    case '/fitness':
    case '/nutrition':
    case '/wellness':
    case '/goals':
    case '/reports':
    case '/settings':
    case '/profile':
      return <DashboardLayout />
    default:
      return <LandingPage />
  }
}

export function AppRouter() {
  return (
    <RouterProvider>
      <RouteView />
    </RouterProvider>
  )
}
