import { env } from 'cloudflare:workers'
import { expo } from '@better-auth/expo'
import { betterAuth } from 'better-auth'
import { emailOTP } from 'better-auth/plugins'

import {
  AUTH_ERROR_MESSAGES,
  AIVO_URLS,
  OTP_EXPIRY_SECONDS,
  OTP_LENGTH,
  mapAuthErrorCode,
} from '@repo/auth-common'

import { sendOtpEmail } from './email-service'
import { getAuthConfig } from './config'

/**
 * Better Auth server instance.
 *
 * Only Google, Facebook, and Email OTP sign-in are enabled. Email/password
 * is disabled by default; implicit account creation occurs after a verified
 * OAuth callback or a verified sign-in OTP.
 */
export const auth = betterAuth({
  ...getAuthConfig(env),
  database: env.AUTH_DB,
  plugins: [
    expo(),
    emailOTP({
      otpLength: OTP_LENGTH,
      expiresIn: OTP_EXPIRY_SECONDS,
      allowedAttempts: 3,
      resendStrategy: 'reuse',
      storeOTP: 'hashed',
      async sendVerificationOTP({ email, otp, type }) {
        // Only sign-in OTPs are part of the AIVO auth flow.
        if (type !== 'sign-in') return
        await sendOtpEmail(env, { to: email, otp })
      },
    }),
  ],
  onAPIError: {
    errorURL: `${env.WEB_APP_URL}/login?error=${encodeURIComponent(AUTH_ERROR_MESSAGES[mapAuthErrorCode()])}`,
  },
})

export { AIVO_URLS }
