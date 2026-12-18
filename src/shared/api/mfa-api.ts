import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';
import { isNotFound } from '@/shared/errors/HttpError.ts';

const MFA_API = `${API_BASE_PATH}/auth/me/mfa`;

/** magnozy-be's `error.reason` on the enrol confirm's `400` for a wrong (or replayed) code (#5). */
export const MFA_CODE_WRONG_REASON = 'mfa_code_wrong';

/**
 * magnozy-be's `error.reason` on the `400` an enrol confirm answers when no set-up is
 * staged any more — over its 10 minutes, or spent by an earlier wrong code (each staged
 * secret takes one try). Typing again cannot help: the set-up starts again (#5).
 */
export const MFA_ENROLL_EXPIRED_REASON = 'mfa_enroll_expired';

export interface MfaEnrollment {
  secret: string;
  otpauthUri: string;
}
export interface MfaConfirmation {
  recoveryCodes: string[];
}
/** What turning two-factor off found: methods it removed, or none left to remove. */
export type MfaDisableOutcome = 'disabled' | 'alreadyOff';

// magnozy-be names the QR URI `provisioning_uri`; accept the older `otpauth_uri`
// alias too so a version skew never breaks enrollment mid-ceremony.
const enrollWireSchema = z.object({
  secret: z.string(),
  provisioning_uri: z.string().optional(),
  otpauth_uri: z.string().optional(),
});
const confirmWireSchema = z.object({ recovery_codes: z.array(z.string()) });
const mfaMethodWireSchema = z.object({ id: z.string() });

export async function getMfaStatus(): Promise<boolean> {
  const res = await apiClient.get<unknown>(MFA_API);
  return z.array(z.unknown()).parse(res.data).length > 0;
}

export async function beginMfaEnrollment(): Promise<MfaEnrollment> {
  const res = await apiClient.post<unknown>(`${MFA_API}/enroll`, {
    method_type: 'MFA_TOTP',
  });
  const wire = enrollWireSchema.parse(res.data);
  const uri = wire.provisioning_uri ?? wire.otpauth_uri;
  if (!uri) throw new Error('MFA enrollment returned no provisioning URI');
  return { secret: wire.secret, otpauthUri: uri };
}

/**
 * Confirm the set-up with the app's 6-digit code. A wrong or expired code is
 * magnozy-be's `400` with its reason ({@link MFA_CODE_WRONG_REASON},
 * {@link MFA_ENROLL_EXPIRED_REASON}) — never a `401`, which the fetch client reads
 * as a dead session (#5).
 */
export async function confirmMfaEnrollment(code: string): Promise<MfaConfirmation> {
  const res = await apiClient.post<unknown>(`${MFA_API}/enroll/confirm`, {
    code,
  });
  return { recoveryCodes: confirmWireSchema.parse(res.data).recovery_codes };
}

/**
 * Disable MFA. magnozy-be has no collection DELETE — each enrolled method is
 * removed by id (`DELETE /auth/me/mfa/:mfa_method_id`, STRONG step-up gated),
 * so list first and delete every enrolled method. A method that is gone answers
 * `404` (another tab or device removed it since the list was read): the goal
 * holds, so it counts as off rather than failing. Nothing left to remove — an
 * empty list, or every method gone — is `alreadyOff` (#5).
 */
export async function disableMfa(): Promise<MfaDisableOutcome> {
  const res = await apiClient.get<unknown>(MFA_API);
  const methods = z.array(mfaMethodWireSchema).parse(res.data);
  let removed = 0;
  for (const method of methods) {
    try {
      await apiClient.delete<unknown>(`${MFA_API}/${encodeURIComponent(method.id)}`);
      removed += 1;
    } catch (error) {
      if (!isNotFound(error)) throw error;
    }
  }
  return removed > 0 ? 'disabled' : 'alreadyOff';
}
