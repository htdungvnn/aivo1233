import { createAuthClient } from 'better-auth/react'
import { emailOTPClient } from 'better-auth/client/plugins'

import { AUTH_ERROR_MESSAGES, mapAuthErrorCode } from '@repo/auth-common'

const baseURL =
  import.meta.env.VITE_AUTH_API_URL ?? `${window.location.origin}/api`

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
