import i18n from '@/lib/i18n/i18n.ts';
import { MFA_CODE_WRONG_REASON } from '@/shared/api/mfa-api.ts';
import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import { apiErrorReasonOf, isHttpError } from '@/shared/errors/HttpError.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';

/**
 * The line under a refused second factor (two-factor.md): a wrong code or a wrong
 * recovery code in its own words, and magnozy-be's lockout (`429 mfa_locked`, 10
 * wrong codes in 15 minutes) with the minutes it names (D40). Anything else falls
 * back to the shared mapping.
 */
export function mfaErrorMessage(error: unknown, recovery: boolean): string {
  const reason = apiErrorReasonOf(error);
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(key, { ns: AUTH_NS, ...options });
  if (reason === MFA_CODE_WRONG_REASON) {
    return t(recovery ? AUTH_KEYS.mfa.errors.recoveryWrong : AUTH_KEYS.mfa.errors.wrong);
  }
  if (reason === 'mfa_locked') {
    const seconds = isHttpError(error) ? error.retryAfterSeconds : undefined;
    return seconds
      ? t(AUTH_KEYS.mfa.errors.lockedRetry, { count: Math.ceil(seconds / 60) })
      : t(AUTH_KEYS.mfa.errors.locked);
  }
  return mapFrontendError(error);
}
