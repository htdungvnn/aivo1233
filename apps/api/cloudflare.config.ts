import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "api",
    compatibilityDate: "2026-12-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint,
    env: {
      // Single shared D1 database (`aivo-db`) for auth and future app data
      AUTH_DB: bindings.d1({
        id: "cc974c74-01a1-4252-91dd-842b3b130811",
        name: "aivo-db",
      }),
      // Cloudflare Email Service outbound sender for sign-in OTPs
      EMAIL: bindings.sendEmail(),
      // Cloudflare Workers AI (meal plan generation + photo analysis)
      AI: bindings.ai(),
      // Secrets (set via `cf` env/secrets, never committed)
      BETTER_AUTH_SECRET: bindings.secret(),
      GOOGLE_CLIENT_ID: bindings.secret(),
      GOOGLE_CLIENT_SECRET: bindings.secret(),
      FACEBOOK_CLIENT_ID: bindings.secret(),
      FACEBOOK_CLIENT_SECRET: bindings.secret(),
      // Public configuration (defaults to the deployed Cloudflare URLs)
      BETTER_AUTH_URL: bindings.secret(),
      AUTH_FROM_EMAIL: bindings.secret(),
      WEB_APP_URL: bindings.secret(),
      MOBILE_APP_SCHEME: bindings.secret(),
    },
  },
});
