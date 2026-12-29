import type { User, Session } from 'better-auth'
import type { Context, Next } from 'hono'

import { auth } from './auth'

declare module 'hono' {
  interface ContextVariableMap {
    user: User
    session: Session
  }
}

/**
 * Resolves and verifies the Better Auth session for protected API routes.
 * Sets `user` and `session` on the Hono context.
 */
export async function requireAuth(c: Context, next: Next) {
  const session = await auth.api.getSession({
    headers: c.req.raw.headers,
  })

  if (!session) {
    return c.json({ error: 'UNAUTHORIZED', message: 'Sign in required.' }, 401)
  }

  c.set('user', session.user)
  c.set('session', session.session)
  await next()
}
