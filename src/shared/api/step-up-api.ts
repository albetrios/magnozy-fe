import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

/**
 * Step-up (re-authentication) API. magnozy-be gates sensitive credential
 * mutations — MFA enrollment, passkey registration, and the destructive
 * revoke/delete family — behind a short "recent step-up" window:
 *
 * - `POST /auth/step-up { code }` — the 6-character emailed code (sent with
 *   `POST /auth/email/send-code`). For a person without settled 2FA it opens a
 *   STRONG window: it can revoke sessions, rotate API keys and remove a sign-in
 *   way (Round 2 #26). A person with settled 2FA is refused (`mfa_step_up_required`).
 * - `POST /auth/me/mfa/verify { code }` — TOTP verification; the step-up path
 *   for 2FA accounts. An app added under 72 hours ago opens only a weak window
 *   (magnozy-be's `email_code_step_up_required`, Round 2 #27).
 *
 * There is no password factor: sign-in is by emailed code, and magnozy-be has none.
 *
 * Both answer a wrong password/code with **401** — a verdict on the
 * credential, not on the access token — so they are sent with `skip401`.
 * Without it the fetch client's reactive auth layer read the 401 as an expired
 * token: it refreshed, replayed the same wrong code, refreshed again, and after
 * the second rejection called `forceLogout()` on a perfectly live session
 * (QA AUTH-01). The caller (`StepUpDialog`) shows the 401 inline instead.
 */
const AUTH_API = `${API_BASE_PATH}/auth`;

/** A credential check's 401 is the answer, never a cue to refresh and replay. */
const CREDENTIAL_CHECK = { skip401: true } as const;

/** Open a step-up window with the emailed 6-character code (strong without settled 2FA). */
export async function stepUpWithEmailCode(code: string): Promise<void> {
  await apiClient.post<unknown>(`${AUTH_API}/step-up`, { code }, CREDENTIAL_CHECK);
}

/** Open a step-up window by verifying a TOTP code (MFA-enabled accounts). */
export async function stepUpWithTotp(code: string): Promise<void> {
  await apiClient.post<unknown>(`${AUTH_API}/me/mfa/verify`, { code }, CREDENTIAL_CHECK);
}

/** magnozy-be's `reason` on the "recent step-up required" 403 (the strong-step-up 403 has none). */
const RECENT_STEP_UP_REQUIRED_REASON = 'recent_step_up_required';

/**
 * The `detail` of magnozy-be's two step-up 403s, in each locale it serves (en, es):
 * `errors:recentStepUpRequired` ("Recent step-up authentication is required…") and
 * `errors:strongStepUpRequired` ("This action needs a recent confirmation…" — API key creation,
 * revokes), which carries no `reason`, so its wording is the only signal.
 */
const STEP_UP_REQUIRED_DETAIL = /step-?up|recent confirmation|confirmación reciente/i;

/**
 * Whether an error is one of magnozy-be's "recent step-up required" 403s — the
 * signal to open the StepUpDialog and retry the original action.
 */
export function isStepUpRequiredError(error: unknown): boolean {
  if (!(error instanceof HttpError) || error.status !== 403) return false;
  const body = (
    error.data as { error?: { detail?: string; reason?: string } } | undefined
  )?.error;
  if (body?.reason === RECENT_STEP_UP_REQUIRED_REASON) return true;
  return STEP_UP_REQUIRED_DETAIL.test(body?.detail ?? error.message);
}
