import { AIVO_URLS } from '@aivo/auth-common'

export const APP_URLS = {
  ...AIVO_URLS,
  authApi: `${AIVO_URLS.api}/api/auth`,
  swagger: `${AIVO_URLS.api}/ui`,
  openapi: `${AIVO_URLS.api}/doc`,
} as const
