import { requireAuth } from '../auth/session'

export { requireAuth }

export interface NutritionEnv {
  AUTH_DB: D1Database
  AI: Ai
}

export function db(c: { env: NutritionEnv }): D1Database {
  return c.env.AUTH_DB
}
