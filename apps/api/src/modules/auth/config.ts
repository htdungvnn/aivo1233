import { AIVO_URLS } from '@aivo/auth-common'

/** Worker bindings declared in `cloudflare.config.ts`. */
export interface AuthEnv {
  AUTH_DB: D1Database
  EMAIL: SendEmail
  BETTER_AUTH_SECRET: string
  GOOGLE_CLIENT_ID: string
  GOOGLE_CLIENT_SECRET: string
  FACEBOOK_CLIENT_ID: string
  FACEBOOK_CLIENT_SECRET: string
  BETTER_AUTH_URL: string
  AUTH_FROM_EMAIL: string
  WEB_APP_URL: string
  MOBILE_APP_SCHEME: string
}

/**
 * Builds the server-only Better Auth configuration from Worker bindings.
 * Secrets and provider credentials never leave the Worker.
 */
export function getAuthConfig(env: AuthEnv) {
  const origins = [
    env.BETTER_AUTH_URL,
    env.WEB_APP_URL,
    `${env.MOBILE_APP_SCHEME}://`,
  ]

  // Expo Go / local development uses exp:// with a LAN host and port.
  if (env.BETTER_AUTH_URL.startsWith('http://localhost')) {
    origins.push('exp://', 'exp://**')
  }

  return {
    baseURL: env.BETTER_AUTH_URL || AIVO_URLS.api,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET,
    trustedOrigins: origins,
    emailAndPassword: {
      enabled: false,
    },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
      },
      facebook: {
        clientId: env.FACEBOOK_CLIENT_ID,
        clientSecret: env.FACEBOOK_CLIENT_SECRET,
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh once per day
      cookieCache: {
        enabled: true,
        maxAge: 5 * 60,
      },
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 10,
    },
  }
}
