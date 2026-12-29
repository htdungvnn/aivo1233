import { expoClient } from '@better-auth/expo/client'
import { emailOTPClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import * as SecureStore from 'expo-secure-store'

import { AUTH_ERROR_MESSAGES, AIVO_URLS, mapAuthErrorCode } from '@repo/auth-common'

// All mobile auth calls go to the deployed Cloudflare API (https://api.aivo.website).
// EXPO_PUBLIC_AUTH_API_URL is only for explicit dev overrides.
const baseURL = process.env.EXPO_PUBLIC_AUTH_API_URL ?? AIVO_URLS.api

export const authClient = createAuthClient({
  baseURL,
  plugins: [
    expoClient({
      scheme: 'aivo',
      storagePrefix: 'aivo',
      storage: SecureStore,
    }),
    emailOTPClient(),
  ],
})

export function authErrorMessage(error: {
  code?: string | null
  message?: string | null
}): string {
  return AUTH_ERROR_MESSAGES[mapAuthErrorCode(error.code, error.message)]
}
