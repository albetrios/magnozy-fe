# `pages/login/two-factor` — TOTP verification step

Route: `/login/two-factor` (D10; the old `/mfa` URL redirects here). Where users land after a successful primary login when MFA is enabled
on their account. When `authApi.login` sees `mfa_required`, it throws
`MfaRequiredError` carrying the short-lived `mfa_session_token`; `LoginForm` catches
it and routes here with that token in router location state (as `mfaToken`). This
page posts the token plus a 6-digit TOTP code to `POST /auth/mfa/login` (public) to
obtain a real access token, then redirects to `/` with "Welcome back".

Screen (two-factor.md): Back to sign in, the butter lock tile, six code boxes (the shared
`TotpCodeInput` `boxes` layout) or the recovery field (uppercased, grouped in fours, sent
without dashes), "Trust this device for 30 days" (default on, sent as `trust_device`), Verify &
continue, and the mode link. Refusals read magnozy-be's reasons (`forms/MfaForm/mfa-error-message.ts`):
`mfa_code_wrong`, `mfa_locked` (with the minutes from `Retry-After`, D40); `mfa_session_invalid`
sends the person back to `/login` with "Your sign-in timed out. Start again."

## Files

| File                     | Responsibility                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `two-factor.route.tsx`   | Route marker — exports `Component` rendering `TwoFactorPage` inside `AuthLayout`.                                                                      |
| `two-factor.manifest.ts` | Page manifest — `kind: 'leaf'`, path `/login/two-factor`, no permission required.                                                                      |
| `TwoFactorPage.tsx`      | Thin wrapper that mounts `MfaForm` behind a `SectionErrorBoundary` and exposes `data-testid="mfa-page"`.                                               |
| `forms/MfaForm/`         | Code input form, calls `authApi.mfaVerify` (→ `POST /auth/mfa/login`), sets the access token, fetches the user, schedules refresh, and navigates home. |

## Test IDs

| ID                        | Surface                                                     |
| ------------------------- | ----------------------------------------------------------- |
| `mfa-page`                | Page container.                                             |
| `mfa-form`                | The form (also the "session expired" variant).              |
| `mfa-code`                | Code entry — OTP boxes, or the text input in recovery mode. |
| `mfa-submit`              | Verify button.                                              |
| `mfa-toggle-recovery`     | Switch between authenticator code and recovery code.        |
| `mfa-back`                | Back to sign in.                                            |
| `mfa-trust-device`        | Trust this device for 30 days (switch).                     |
| `form-error`              | The refusal line under the code (`role="alert"`).           |
| `mfa-form-boundary-error` | Section-boundary fallback when the form itself throws.      |

## Resilience

Two standing rules from `agent-os/rules/fe-resilient-interactions.mdc` apply here, and
both are covered by regression tests that fail if the guard is removed:

- **Single-flight (rule 1).** The MFA session token is **single use**, so a duplicate
  verify spends a token magnozy-be has already burned and fails the sign-in the first
  request just won. `disabled={pending}` is only the affordance; `verifyingRef` is the
  guarantee — it latches synchronously, so a double-click or a second `onComplete`
  from the code boxes inside the same frame never reaches the API. The latch is
  released **only** on failure. On success it is held, and `handedOff` keeps the form
  pending across the awaited `navigate()`, so "Verifying..." never flips back to an
  armed "Verify" while the route is still swapping.
- **Contained crash (rule 2).** `TwoFactorPage` wraps the form in `SectionErrorBoundary`.
  Without it a throw in the code entry escalates to the route boundary and replaces
  the whole auth screen mid-login — a dead end the user cannot restart without fresh
  credentials.

## State

No page-local Zustand store. The `mfaToken` is read from `useLocation().state`
(set by `LoginForm` on the MFA challenge response). Auth state writes go through
`useAuthStore` and the shared token helpers in `@/shared/auth/`.
