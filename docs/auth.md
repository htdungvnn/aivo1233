# AIVO — Authentication Feature Specification

**Status:** Proposed feature design; reconcile with actual repository and approved Stitch UI before coding  
**Scope:** Login only, across Web and Mobile  
**Stack:** Better Auth + Cloudflare Workers/Hono + Cloudflare Email Service + React/Vite + Expo/React Native

## 1. Product decision

AIVO offers **three login methods only**:
1. Continue with Google
2. Continue with Facebook
3. Continue with Email (one-time passcode / OTP)

**No registration screen, password login, password reset, or separate sign-up flow.** First-time users may be provisioned automatically by Better Auth after successful social login or email OTP verification. This is *implicit account creation*, not a separate registration feature. If the product intends to allow only pre-existing invited users, that is a different access policy and must be explicitly approved.

The same identity/session backend serves Web and Mobile. Each platform owns its own presentation, navigation, and platform-specific OAuth callback handling.

## 2. Feature boundaries

### In scope
- Three login buttons/methods
- Email entry, send OTP, verify OTP, resend OTP
- Google/Facebook OAuth initiation, callback, cancel, failure handling
- Automatic first-login account provisioning
- Session restore, expiration, sign-out
- Auth route/screen guards
- Consistent UX states and navigation across Web/Mobile
- Shared auth feature contracts and error mapping
- Authentication-only tests

### Out of scope
- Registration forms, passwords, reset-password flows
- Database schema, SQL, migrations, profile/onboarding design
- Social account linking UI, roles/permissions, subscriptions, workouts, nutrition
- Additional providers, MFA, passkeys, phone OTP
- Replacing unrelated application navigation or UI

## 3. Module ownership and suggested layout

Use existing repository conventions when they differ. Do not create packages solely to mirror this diagram if equivalent modules already exist.

```text
apps/
  api/
    src/modules/auth/
      auth.ts                  # Better Auth server configuration
      routes.ts                # Hono handler mount
      email-otp.ts             # Better Auth OTP plugin configuration
      email-service.ts         # Cloudflare Email Service sender adapter
      session.ts               # Server-side session resolver / guard
      config.ts                # Provider config, trusted origins, redirect policy
  web/
    src/features/auth/
      auth-client.ts           # Better Auth React client
      pages/LoginPage.tsx
      pages/EmailOtpPage.tsx
      pages/AuthCallbackPage.tsx
      components/LoginMethods.tsx
      components/AuthError.tsx
      AuthGate.tsx
  mobile/
    src/features/auth/
      auth-client.ts           # Better Auth Expo client + secure storage
      screens/LoginScreen.tsx
      screens/EmailOtpScreen.tsx
      components/LoginMethods.tsx
      components/AuthError.tsx
      auth-navigation.ts       # Callback/deep link and auth navigator
packages/
  auth-common/
    src/types.ts               # UI-facing types, no secrets
    src/errors.ts              # Shared error codes and safe messages
    src/validation.ts          # Email and OTP input validation
    src/flow.ts                # Pure navigation/flow helpers
    src/index.ts
```

### Dependency rules
- `apps/api`: imports Better Auth server APIs, Cloudflare bindings, and persistence adapter. No UI imports.
- `apps/web`: imports Better Auth React client + pure `packages/auth-common` helpers.
- `apps/mobile`: imports Better Auth Expo client + pure `packages/auth-common` helpers.
- `packages/auth-common`: platform-neutral, **no** server secrets, Node/Workers bindings, React Native modules, or browser-only APIs.
- Do not share a single auth-client instance across Web and Mobile; they require different storage and callback integrations.
- Do not hand-build duplicate OAuth/OTP protocols when Better Auth already provides them.

## 4. Better Auth configuration

### Server
- Use Better Auth as the sole auth authority, mounted under the existing Hono API (typically `/api/auth/*`).
- Configure `socialProviders.google` and `socialProviders.facebook` with server-only client secrets.
- Enable the `emailOTP` plugin for **sign-in** only.
- Keep email/password auth disabled.
- Configure secure session cookies, exact trusted origins, allowed callback/redirect URLs, rate limits, and proper Cloudflare client-IP header handling.
- Verify the installed Better Auth version, Hono integration, and Workers compatibility before writing configuration.
- Protect AIVO API endpoints using verified Better Auth sessions, not client-provided user IDs.
- Allow implicit account creation after successfully verified identity; never create an account merely because an OTP was requested.

### Google/Facebook
- Use provider-hosted OAuth consent/login pages.
- Configure separate development/production callback URLs matching Better Auth `baseURL` and auth route prefix.
- On Mobile use the official Better Auth Expo integration with system-browser OAuth and a validated deep-link return.
- Never embed Google/Facebook client secrets in either client.
- If Facebook does not provide an email, use the provider's documented safe handling policy. Do not fabricate an email or automatically merge accounts by unverified email.
- Prevent account takeover: link identities only through provider-supported verified mechanisms and an explicitly reviewed policy.

### Email OTP
- Use `emailOTP` plugin and its `sendVerificationOTP` callback to deliver `type: 'sign-in'` codes.
- Use `emailOtp.sendVerificationOtp({ email, type: 'sign-in' })` and the corresponding plugin sign-in/verification method documented for the installed version.
- Default proposed UX: 6-digit code, 5-minute expiry, 60-second resend cooldown, limited verification attempts. Confirm these are configurable in the installed Better Auth version; enforce limits server-side, not just in UI.
- Never store OTPs in logs, analytics, client persistence, or email templates beyond the required delivery payload.
- A resend should follow plugin-supported invalidation/replacement semantics; do not implement parallel custom OTP storage.
- Normalize email consistently, but let Better Auth own credential verification.

## 5. Cloudflare Email Service

**Preferred delivery:** Native Cloudflare Email Service `send_email` Worker binding, wrapped by `email-service.ts`.

```ts
// Conceptual adapter contract, not a complete Better Auth configuration.
type OtpEmailSender = (input: {
  to: string;
  otp: string;
  expiresInMinutes: number;
}) => Promise<void>;
```

- Configure a verified sending domain, sender address (e.g. `login@<owned-domain>`), SPF/DKIM/DMARC, and Worker `send_email` binding.
- Use a branded AIVO template: subject, code, expiration, and “ignore if not requested” notice.
- On Workers Free, sending is restricted to verified recipient addresses. **Production OTP to arbitrary users requires Workers Paid with an onboarded sending domain** and is subject to quotas/rate limits.
- Handle binding failures and throttling with safe UI errors and observability without logging OTP content.
- Use a fake/captured sender in tests; no real email should be sent by automated test suites.
- Cloudflare Email Routing alone is not the outbound OTP sender; use Email Sending.

## 6. End-to-end login flows

### A. Google / Facebook
1. User taps **Continue with Google/Facebook**.
2. Disable the chosen button and initiate Better Auth social sign-in.
3. Provider authenticates user and returns through Better Auth callback.
4. Better Auth validates OAuth state and establishes session; first successful login may create the account automatically.
5. Client retrieves current session, clears pending state, and enters existing signed-in AIVO navigation.
6. Cancellation returns to login without an alarming error; provider/network errors show retry.

### B. Email OTP
1. User taps **Continue with Email**.
2. Show email entry and **Send code**.
3. Validate email format; call Better Auth OTP send method.
4. Cloudflare Email Service delivers the code.
5. Show OTP entry with masked email, countdown, resend, edit email, and back.
6. Submit code to Better Auth; only a successful server verification establishes a session.
7. Enter existing signed-in AIVO navigation; first verified login may create the account.
8. Handle invalid, expired, too-many-attempts, rate-limited, and email-delivery failures distinctly.

### C. Session restore and logout
- Startup: `checking` -> `authenticated` or `unauthenticated`; show loading until resolved.
- Valid session: resume signed-in app.
- Network outage: show retry, do not falsely classify as logged out.
- Expired/revoked session: clear stale UI state and return to login.
- Logout: invoke Better Auth sign-out, clear user-scoped caches, reset navigation; handle server failure honestly.

## 7. Complete Web/Mobile UI mapping

**Design rule:** Reuse approved Stitch design components, typography, colors, spacing, and icons. This is a **functional mapping**, not a claim that the corresponding screens already exist. Inspect the actual Web/Mobile UI and route files before implementation.

| UI ID | User-facing state / screen | Web mapping | Mobile mapping | Main action / result |
|---|---|---|---|---|
| AUTH-01 | Login landing | `/login`, `LoginPage` | `LoginScreen` | Google / Facebook / Email buttons |
| AUTH-02 | Google OAuth pending | Login overlay/loading | System browser + pending state | Launch provider |
| AUTH-03 | Facebook OAuth pending | Login overlay/loading | System browser + pending state | Launch provider |
| AUTH-04 | OAuth callback processing | Auth callback route | Deep-link callback handler | Resolve session and redirect |
| AUTH-05 | OAuth canceled | Login with neutral notice | Return to LoginScreen | Retry or choose another method |
| AUTH-06 | OAuth failure | Inline/banner error | Inline/banner error | Retry login |
| AUTH-07 | Email entry | `/login/email` or in-page step | `EmailEntry` step/screen | Enter email, Send code |
| AUTH-08 | OTP sending | Disabled send button + spinner | Same behavior | Prevent double submission |
| AUTH-09 | OTP entry | `/login/otp` or in-page step | `EmailOtpScreen` | Enter 6-digit code |
| AUTH-10 | OTP verifying | Spinner, inputs disabled | Same behavior | Verify code |
| AUTH-11 | OTP invalid | Inline code error | Inline code error | Retry within limit |
| AUTH-12 | OTP expired | Expiry notice + resend | Same behavior | Request fresh code |
| AUTH-13 | Resend cooldown | Countdown, disabled resend | Same behavior | Resend when allowed |
| AUTH-14 | OTP delivery failure | Retry notice | Retry notice | Retry safely |
| AUTH-15 | Rate limited | Retry-later state | Retry-later state | Avoid request loops |
| AUTH-16 | Session initializing | `AuthGate` skeleton | Splash/loading gate | Restore session |
| AUTH-17 | Authenticated | Existing `/app/*` entry | Existing app navigator | Open app |
| AUTH-18 | Session expired | Login redirect + notice | Auth navigator + notice | Reauthenticate |
| AUTH-19 | Offline/session unknown | Retry/offline UI | Retry/offline UI | Preserve safe state |
| AUTH-20 | Sign out pending/success/failure | Existing account-menu action | Existing settings/account action | Revoke session and clear caches |

### Login landing layout (both platforms)
- AIVO logo/brand and a concise login heading.
- Primary button: **Continue with Google**.
- Secondary button: **Continue with Facebook**.
- Divider: **or**.
- Button: **Continue with Email**.
- Short privacy/terms links if already present in approved design.
- **Do not render:** Create account, Register, Password, Forgot password, Confirm password.

### Email OTP layout (both platforms)
- Email input screen: email field, Send code button, back navigation.
- Code screen: masked email, six accessible digit inputs or one accessible OTP input, paste/autofill support, Verify button, resend countdown, Change email.
- Mobile: keyboard avoidance, iOS one-time-code autofill, Android autofill where supported, safe-area spacing.
- Web: keyboard submit, browser autocomplete, visible focus rings, responsive widths.
- Never expose OTP in analytics, error logs, URL query parameters, or persistent storage.

### UI state contract

```ts
export type LoginMethod = 'google' | 'facebook' | 'email-otp';
export type LoginStep =
  | 'login' | 'email-entry' | 'otp-entry' | 'oauth-pending'
  | 'session-checking' | 'authenticated';
export type LoginErrorCode =
  | 'INVALID_EMAIL' | 'INVALID_OTP' | 'OTP_EXPIRED'
  | 'OTP_RATE_LIMITED' | 'EMAIL_DELIVERY_FAILED'
  | 'OAUTH_CANCELLED' | 'OAUTH_FAILED'
  | 'SESSION_EXPIRED' | 'NETWORK_ERROR' | 'UNKNOWN';
```

Keep these UI-facing types in `packages/auth-common`. Better Auth's server/session types remain authoritative and must not be duplicated by a custom authentication engine.

## 8. API ownership and client integration

| Concern | Owner | Notes |
|---|---|---|
| OAuth provider config/callback | `apps/api/modules/auth` | Better Auth built-in social providers |
| OTP generation/verification | `apps/api/modules/auth` | Better Auth Email OTP plugin |
| OTP email delivery | `apps/api/modules/auth/email-service` | Cloudflare Email Service binding |
| Session verification | `apps/api/modules/auth/session` | Better Auth server API |
| Shared UI types/errors/validation | `packages/auth-common` | Pure TypeScript only |
| Web auth client, routes, screens | `apps/web/features/auth` | Better Auth React client |
| Mobile auth client, deep links, screens | `apps/mobile/features/auth` | Better Auth Expo plugin + secure storage |

Do not create bespoke REST endpoints for login or OTP if Better Auth already exposes them. Mount Better Auth's handler under the agreed auth prefix; document the actual URL after repository inspection.

## 9. Security and operational checks

- OAuth state/redirect integrity; exact callback allowlists; provider secrets only on server.
- Mobile secure storage through the official Expo integration; system-browser OAuth.
- Cookie security and CSRF protection for Web; exact CORS/trusted origins.
- Rate-limit OTP sends, resends, and verification attempts server-side.
- Generic responses where appropriate to avoid account enumeration.
- No implicit linking based on unverified emails; handle Facebook missing-email responses safely.
- Restrict session access to authenticated server context, not client-supplied IDs.
- Monitor email delivery failures, throttling, OAuth errors, and auth latency without logging secrets.
- Review provider app approval and production callback setup before release.

## 10. Acceptance criteria

- [ ] Web and Mobile show only Google, Facebook, and Email OTP login methods.
- [ ] No registration/password UI or endpoints are introduced by AIVO.
- [ ] First successful login provisions the account automatically when needed.
- [ ] Google OAuth works on Web and real iOS/Android builds.
- [ ] Facebook OAuth works on Web and real iOS/Android builds.
- [ ] Email OTP sends through Cloudflare Email Service and verifies through Better Auth.
- [ ] Invalid/expired OTP, resend cooldown, rate limiting, and delivery failures are handled.
- [ ] All AUTH-01 through AUTH-20 UI states are mapped to existing or newly implemented screens.
- [ ] Session restore, expiration, and logout work on both platforms.
- [ ] Shared `packages/auth-common` contains no platform-specific or secret-bearing code.
- [ ] Protected backend routes reject unauthenticated requests.
- [ ] E2E tests cover social callbacks, OTP, session persistence, logout, and offline errors.
- [ ] CI/typecheck/lint/tests pass; implementation follows `AGENTS.md` GitHub Flow.

## 11. Implementation sequence

1. Audit existing auth and approved Stitch UI for Web/Mobile; build an actual-file-to-AUTH-ID mapping without changing unrelated screens.
2. Verify Better Auth/Expo/Workers versions, Google/Meta credentials, and Cloudflare Email Service plan/domain/binding.
3. Implement Better Auth social providers, Email OTP plugin, session guard, and Cloudflare sender in API module.
4. Implement pure shared types/error mapping/validation in `packages/auth-common`.
5. Wire Web UI states/routes to Better Auth client and session guard.
6. Wire Mobile UI states, secure storage, deep links, and session restoration.
7. Test all AUTH-01 to AUTH-20 states, provider callbacks, delivery failures, and session lifecycle.
8. Open a feature PR and fix required CI checks. Do not merge or deploy without authorization.

## 12. References
- [Better Auth Google](https://better-auth.com/docs/authentication/google)
- [Better Auth Facebook](https://better-auth.com/docs/authentication/facebook)
- [Better Auth Email OTP](https://better-auth.com/docs/plugins/email-otp)
- [Better Auth Expo](https://better-auth.com/docs/integrations/expo)
- [Better Auth Hono](https://better-auth.com/docs/integrations/hono)
- [Cloudflare Email Service](https://developers.cloudflare.com/email-service/)
- [Cloudflare Workers email sending](https://developers.cloudflare.com/email-service/api/send-emails/workers-api/)
- [Cloudflare Email Service limits](https://developers.cloudflare.com/email-service/platform/limits/)

**Scope lock:** Auth feature only. No DB schema, no registration UI, no password flow, no unrelated AIVO features.
