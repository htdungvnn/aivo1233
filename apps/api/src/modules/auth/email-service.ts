import { OTP_EXPIRY_SECONDS } from '@repo/auth-common'

import type { AuthEnv } from './config'

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

/** Sends a sign-in OTP through the Cloudflare Email Service binding. */
export async function sendOtpEmail(
  env: AuthEnv,
  input: { to: string; otp: string },
): Promise<void> {
  const minutes = Math.round(OTP_EXPIRY_SECONDS / 60)
  const code = escapeHtml(input.otp)
  const subject = 'Your AIVO verification code'

  const text = [
    'Your AIVO verification code:',
    '',
    input.otp,
    '',
    `This code expires in ${minutes} minutes.`,
    'If you did not request it, you can safely ignore this email.',
  ].join('\n')

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#0d0f12;font-family:Inter,Arial,sans-serif;color:#e2e2e6;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#111317;border:1px solid #333538;border-radius:12px;padding:32px;">
      <tr><td style="font-size:20px;font-weight:700;color:#ff6b00;letter-spacing:0.06em;">AIVO</td></tr>
      <tr><td style="padding-top:20px;font-size:18px;font-weight:600;color:#e2e2e6;">Your verification code</td></tr>
      <tr><td style="padding-top:12px;font-size:14px;color:#e2bfb0;">Enter this one-time code to sign in to AIVO:</td></tr>
      <tr><td style="padding:24px 0;font-size:34px;font-weight:700;letter-spacing:0.3em;color:#ffb693;">${code}</td></tr>
      <tr><td style="font-size:13px;color:#a98a7d;">This code expires in ${minutes} minutes. If you did not request it, you can safely ignore this email.</td></tr>
    </table>
  </body>
</html>`

  await env.EMAIL.send({
    from: { email: env.AUTH_FROM_EMAIL, name: 'AIVO' },
    to: input.to,
    subject,
    text,
    html,
  })
}
