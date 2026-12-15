/**
 * In-memory hand-off of the short-lived MFA session token across the client-side
 * `/login` → `/login/two-factor` navigation.
 *
 * The token is held in a **module closure** — never `sessionStorage` /
 * `localStorage` — so a sensitive credential is never written to disk as clear
 * text (CodeQL `js/clear-text-storage-of-sensitive-data`). This mirrors the
 * access-token storage rule in `token.ts` (tokens live in memory only).
 *
 * The `/login` → `/login/two-factor` step is a SPA route change (`navigate({ to: '/login/two-factor' })`),
 * so the value survives it. A full page reload drops it; magnozy-be then still holds the
 * ticket in the httpOnly `mfa_challenge` cookie (path `/api/v1/auth/mfa`), so
 * {@link readMfaChallenge} tells whether a step is pending, and `POST /auth/mfa/login`
 * without `mfa_session_token` finishes it from the cookie.
 */
import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';

type MfaHandoff = { mfaSessionToken: string; redirect?: string };

let handoff: MfaHandoff | null = null;

/** Stash the short-lived MFA session token (+ optional post-MFA redirect). */
export function stashMfaHandoff(mfaSessionToken: string, redirect?: string): void {
  handoff = redirect ? { mfaSessionToken, redirect } : { mfaSessionToken };
}

/** Read the pending MFA hand-off; `mfaSessionToken` is `''` when none is stashed. */
export function readMfaHandoff(): MfaHandoff {
  return handoff ?? { mfaSessionToken: '' };
}

/** Drop the stashed hand-off (after a successful verify, or on teardown). */
export function clearMfaHandoff(): void {
  handoff = null;
}

/** `GET /auth/mfa/challenge` — the MFA challenge object (never the token). */
const mfaChallengeWire = z.object({
  methods: z.array(z.enum(['totp', 'recovery_code'])),
  expires_at: z.string(),
});

/** The pending second-factor step of a sign-in: the codes it takes and when it ends. */
export interface MfaChallenge {
  methods: Array<'totp' | 'recovery_code'>;
  expiresAt: string;
}

/** magnozy-be's reason when no live ticket backs the `mfa_challenge` cookie. */
const MFA_CHALLENGE_NOT_FOUND = 'mfa_challenge_not_found';

/**
 * Reads the pending 2FA step from the `mfa_challenge` cookie (sent with credentials) without
 * spending it — what lets a reloaded `/login/two-factor` resume. `null` when none is pending
 * (`404 mfa_challenge_not_found`: no cookie, or its ticket is spent or expired — the screen
 * restarts sign-in); any other failure rejects.
 */
export async function readMfaChallenge(): Promise<MfaChallenge | null> {
  try {
    const res = await apiClient.get<unknown>(`${API_BASE_PATH}/auth/mfa/challenge`);
    const wire = mfaChallengeWire.parse(res.data);
    return { methods: wire.methods, expiresAt: wire.expires_at };
  } catch (error) {
    if (apiErrorReasonOf(error) === MFA_CHALLENGE_NOT_FOUND) return null;
    throw error;
  }
}
