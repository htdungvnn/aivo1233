export * from './urls'
export type { LoginMethod } from './types'

export type LoginStep =
  | 'login'
  | 'email-entry'
  | 'otp-entry'
  | 'oauth-pending'
  | 'session-checking'
  | 'authenticated';

export type LoginErrorCode =
  | 'INVALID_EMAIL'
  | 'INVALID_OTP'
  | 'OTP_EXPIRED'
  | 'OTP_RATE_LIMITED'
  | 'EMAIL_DELIVERY_FAILED'
  | 'OAUTH_CANCELLED'
  | 'OAUTH_FAILED'
  | 'SESSION_EXPIRED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export const AUTH_ERROR_MESSAGES: Record<LoginErrorCode, string> = {
  INVALID_EMAIL: 'Please enter a valid email address.',
  INVALID_OTP: 'Invalid verification code. Please try again.',
  OTP_EXPIRED: 'This code has expired. Request a new one.',
  OTP_RATE_LIMITED: 'Too many attempts. Please wait and request a new code.',
  EMAIL_DELIVERY_FAILED: 'We could not send the code. Please try again.',
  OAUTH_CANCELLED: 'Sign-in was cancelled.',
  OAUTH_FAILED: 'Sign-in could not be completed. Please try again.',
  SESSION_EXPIRED: 'Your session has expired. Please sign in again.',
  NETWORK_ERROR: 'Network unavailable. Please check your connection and retry.',
  UNKNOWN: 'Something went wrong. Please try again.',
};

export const OTP_LENGTH = 6;
export const OTP_EXPIRY_SECONDS = 300;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_PATTERN = new RegExp(`^\\d{${OTP_LENGTH}}$`);

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(normalizeEmail(email));
}

export function isValidOtp(otp: string): boolean {
  return OTP_PATTERN.test(otp.trim());
}

export function maskEmail(email: string): string {
  const normalized = normalizeEmail(email);
  const [local, domain] = normalized.split('@');
  if (!local || !domain) return normalized;
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${'*'.repeat(Math.max(2, local.length - visible.length))}@${domain}`;
}

/** Maps Better Auth API error codes/messages onto safe UI-facing codes. */
export function mapAuthErrorCode(
  code?: string | null,
  message?: string | null,
): LoginErrorCode {
  const normalized = `${code ?? ''} ${message ?? ''}`.toLowerCase();

  if (normalized.includes('too_many_attempts') || normalized.includes('rate_limit')) {
    return 'OTP_RATE_LIMITED';
  }
  if (normalized.includes('expired') || normalized.includes('otp_expired')) {
    return 'OTP_EXPIRED';
  }
  if (normalized.includes('invalid_otp') || normalized.includes('invalid code')) {
    return 'INVALID_OTP';
  }
  if (normalized.includes('email') && normalized.includes('send')) {
    return 'EMAIL_DELIVERY_FAILED';
  }
  if (normalized.includes('oauth') || normalized.includes('social')) {
    return 'OAUTH_FAILED';
  }
  if (normalized.includes('network') || normalized.includes('fetch')) {
    return 'NETWORK_ERROR';
  }
  return 'UNKNOWN';
}
