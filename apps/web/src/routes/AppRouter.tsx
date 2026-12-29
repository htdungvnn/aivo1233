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
