import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'api',
    compatibilityDate: '2026-12-17',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint,
    env: {
      // Auth persistence (Better Auth D1 adapter)
      AUTH_DB: bindings.d1(),
      // Cloudflare Email Service outbound sender for sign-in OTPs
      EMAIL: bindings.sendEmail(),
      // Secrets (set via `cf` env/secrets, never committed)
      BETTER_AUTH_SECRET: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      FACEBOOK_CLIENT_ID: bindings.secret(),
      FACEBOOK_CLIENT_SECRET: bindings.secret(),
      // Public configuration
      BETTER_AUTH_URL: bindings.text('http://localhost:8787'),
      AUTH_FROM_EMAIL: bindings.text('login@aivo.app'),
      WEB_APP_URL: bindings.text('http://localhost:5173'),
      MOBILE_APP_SCHEME: bindings.text('aivo'),
    }
  }
})
