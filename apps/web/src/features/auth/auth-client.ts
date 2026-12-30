import { createAuthClient } from 'better-auth/react'
import { emailOTPClient } from 'better-auth/client/plugins'

import { AUTH_ERROR_MESSAGES, AIVO_URLS, mapAuthErrorCode } from '@aivo/auth-common'

// Always call the deployed Cloudflare API (https://api.aivo.website).
// VITE_AUTH_API_URL is only for explicit dev overrides.
const baseURL = import.meta.env.VITE_AUTH_API_URL ?? `${AIVO_URLS.api}/api`

export const authClient = createAuthClient({
  baseURL,
  plugins: [emailOTPClient()],
})

export function authErrorMessage(error: {
  code?: string | null
  message?: string | null
}): string {
  return AUTH_ERROR_MESSAGES[mapAuthErrorCode(error.code, error.message)]
}
