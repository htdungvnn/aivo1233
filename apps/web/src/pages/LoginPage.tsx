import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  AUTH_ERROR_MESSAGES,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_SECONDS,
  isValidEmail,
  isValidOtp,
  mapAuthErrorCode,
  maskEmail,
  normalizeEmail,
} from '@repo/auth-common'

import { Button, Link } from '../components/Button'
import { Input } from '../components/Input'
import { authClient, authErrorMessage } from '../features/auth/auth-client'
import { AuthLayout } from '../layouts/AuthLayout'
import { useRouter } from '../routes/useRouter'

type SocialProvider = 'google' | 'facebook'
type LoginStep = 'email-entry' | 'otp-entry'

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="w-5 h-5" viewBox="0 0 24 24">
      <path d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z" fill="#EA4335" />
      <path d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z" fill="#4285F4" />
      <path d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 12.3s.6 3.3 1.6 5.3l3.7-2.8z" fill="#FBBC05" />
      <path d="M12 23.6c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 20.9 7.4 23.6 12 23.6z" fill="#34A853" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg aria-hidden="true" className="w-5 h-5" fill="#1877F2" viewBox="0 0 24 24">
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  )
}

export function LoginPage() {
  const { navigate } = useRouter()
  const [step, setStep] = useState<LoginStep>('email-entry')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [emailInvalid, setEmailInvalid] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [pendingProvider, setPendingProvider] = useState<SocialProvider | null>(null)
  const [otpError, setOtpError] = useState<string | null>(null)
  const [resendRemaining, setResendRemaining] = useState(0)

  useEffect(() => {
    if (resendRemaining <= 0) return
    const timer = window.setInterval(() => {
      setResendRemaining((value) => Math.max(0, value - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [resendRemaining])

  const sendOtp = async () => {
    const normalizedEmail = normalizeEmail(email)
    if (!isValidEmail(normalizedEmail)) {
      setEmailInvalid(true)
      setOtpError(null)
      return
    }

    setEmailInvalid(false)
    setOtpError(null)
    setSubmitting(true)
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: normalizedEmail,
        type: 'sign-in',
      })
      if (error) {
        setOtpError(authErrorMessage(error))
        return
      }
      setEmail(normalizedEmail)
      setOtp('')
      setResendRemaining(OTP_RESEND_COOLDOWN_SECONDS)
      setStep('otp-entry')
    } catch {
      setOtpError(AUTH_ERROR_MESSAGES.NETWORK_ERROR)
    } finally {
      setSubmitting(false)
    }
  }

  const verifyOtp = async () => {
    const code = otp.trim()
    if (!isValidOtp(code)) {
      setOtpError(`Enter the ${OTP_LENGTH}-digit code from your email.`)
      return
    }

    setOtpError(null)
    setSubmitting(true)
    try {
      const { error } = await authClient.signIn.emailOtp({
        email: normalizeEmail(email),
        otp: code,
      })
      if (error) {
        const mapped = mapAuthErrorCode(error.code, error.message)
        setOtpError(
          mapped === 'OTP_EXPIRED' || mapped === 'OTP_RATE_LIMITED'
            ? AUTH_ERROR_MESSAGES[mapped]
            : AUTH_ERROR_MESSAGES.INVALID_OTP,
        )
        return
      }
      navigate('/')
    } catch {
      setOtpError(AUTH_ERROR_MESSAGES.NETWORK_ERROR)
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (step === 'email-entry') {
      void sendOtp()
    } else {
      void verifyOtp()
    }
  }

  const handleSocialSignIn = async (provider: SocialProvider) => {
    setOtpError(null)
    setPendingProvider(provider)
    try {
      const { error } = await authClient.signIn.social({
        provider,
        callbackURL: window.location.origin,
      })
      if (error) {
        setOtpError(authErrorMessage(error))
      }
    } catch {
      setOtpError(AUTH_ERROR_MESSAGES.NETWORK_ERROR)
    } finally {
      setPendingProvider(null)
    }
  }

  const primaryLabel =
    step === 'email-entry'
      ? submitting
        ? 'Sending OTP…'
        : 'Send OTP'
      : submitting
        ? 'Verifying…'
        : resendRemaining > 0
          ? `Resend OTP in ${resendRemaining}s`
          : 'Resend OTP'

  return (
    <AuthLayout>
      <div className="w-full max-w-[440px] bg-surface-container-low border border-surface-variant rounded-xl p-8 md:p-space-xl">
        <div className="mb-8">
          <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight mb-2">Welcome back</h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Sign in to your AIVO Health Intelligence account.
          </p>
        </div>

        <div className="flex flex-col gap-3 mb-6">
          <button
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-surface-container-lowest border border-surface-variant hover:border-outline-variant rounded-lg font-label-lg text-label-lg text-on-surface transition-colors duration-200 active:scale-[0.99] disabled:opacity-60"
            disabled={pendingProvider !== null}
            onClick={() => void handleSocialSignIn('google')}
            type="button"
          >
            <GoogleIcon />
            <span>{pendingProvider === 'google' ? 'Connecting to Google…' : 'Continue with Google'}</span>
          </button>
          <button
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-surface-container-lowest border border-surface-variant hover:border-outline-variant rounded-lg font-label-lg text-label-lg text-on-surface transition-colors duration-200 active:scale-[0.99] disabled:opacity-60"
            disabled={pendingProvider !== null}
            onClick={() => void handleSocialSignIn('facebook')}
            type="button"
          >
            <FacebookIcon />
            <span>{pendingProvider === 'facebook' ? 'Connecting to Facebook…' : 'Continue with Facebook'}</span>
          </button>
        </div>

        <div className="relative flex items-center py-2 mb-6">
          <div className="flex-grow border-t border-surface-variant" />
          <span className="flex-shrink mx-4 font-label-sm text-label-sm text-on-surface-variant/70">OR</span>
          <div className="flex-grow border-t border-surface-variant" />
        </div>

        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          {step === 'email-entry' ? (
            <div>
              <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="email">
                Email address
              </label>
              <Input
                autoComplete="email"
                id="email"
                invalid={emailInvalid}
                name="email"
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (emailInvalid) setEmailInvalid(false)
                }}
                placeholder="name@example.com"
                required
                type="email"
                value={email}
              />
              {emailInvalid && (
                <p className="mt-2 font-body-sm text-body-sm text-error">
                  {AUTH_ERROR_MESSAGES.INVALID_EMAIL}
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block font-label-lg text-label-lg text-on-surface mb-2" htmlFor="otp">
                Verification code
              </label>
              <Input
                autoComplete="one-time-code"
                id="otp"
                inputMode="numeric"
                maxLength={OTP_LENGTH}
                name="otp"
                onChange={(event) => {
                  setOtp(event.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))
                  if (otpError) setOtpError(null)
                }}
                placeholder="000000"
                required
                type="text"
                value={otp}
              />
              <button
                className="mt-2 font-body-sm text-body-sm text-primary hover:underline"
                onClick={() => {
                  setStep('email-entry')
                  setOtp('')
                  setOtpError(null)
                }}
                type="button"
              >
                Change email
              </button>
            </div>
          )}

          <Button
            className="w-full py-3 px-6 rounded-lg"
            disabled={submitting || pendingProvider !== null || (step === 'otp-entry' && resendRemaining > 0 && !otp)}
            type="submit"
          >
            {step === 'otp-entry' && otp ? (submitting ? 'Verifying…' : 'Verify code') : primaryLabel}
          </Button>

          {step === 'otp-entry' && (
            <div
              className="p-4 rounded-lg bg-surface-container border border-surface-variant border-l-4 border-l-primary-container"
              role="status"
              aria-live="polite"
            >
              <p className="font-body-sm text-body-sm text-on-surface">
                One-time passcode sent to <span className="font-semibold text-primary">{maskEmail(email)}</span>. Check your inbox to continue.
              </p>
            </div>
          )}

          {otpError && (
            <div className="p-4 rounded-lg bg-error-container/20 border border-error/40 text-error font-body-sm" role="alert">
              {otpError}
            </div>
          )}
        </form>

        <p className="mt-6 text-center font-body-sm text-body-sm text-on-surface-variant/80 leading-relaxed">
          By continuing, you agree to AIVO&apos;s{' '}
          <Link to="/#faq" className="text-on-surface hover:text-primary underline underline-offset-4 transition-colors duration-200">
            Terms of Service
          </Link>{' '}
          and{' '}
          <Link to="/#faq" className="text-on-surface hover:text-primary underline underline-offset-4 transition-colors duration-200">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </AuthLayout>
  )
}
