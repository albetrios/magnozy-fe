import { z } from 'zod';

import { AUTH_KEYS } from '@/shared/auth/auth-shell.constants.ts';

const v = AUTH_KEYS.validation;

/** A recovery code as magnozy-be issues it: 12 base32 characters, no separators. */
const MFA_RECOVERY_CODE_LENGTH = 12;

/**
 * The recovery code as the person types it (two-factor.md): uppercased, anything
 * but A–Z / 0–9 dropped, at most 12 characters, shown in groups of four.
 */
export function formatRecoveryCode(raw: string): string {
  const clean = raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, MFA_RECOVERY_CODE_LENGTH);
  return clean.match(/.{1,4}/g)?.join('-') ?? '';
}

/** The recovery code as magnozy-be reads it — the groups' dashes removed. */
export function recoveryCodeValue(display: string): string {
  return display.replace(/-/g, '');
}

/** Validates the two-factor form, checking the code's format against the authenticator or recovery-code mode. */
export const mfaVerifySchema = z
  .object({
    code: z.string().trim().min(1, v.codeRequired),
    useRecoveryCode: z.boolean().optional(),
    /** Set the 30-day `trusted_device` cookie on a right code (default on, D-row T1). */
    trustDevice: z.boolean().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.useRecoveryCode) {
      if (recoveryCodeValue(val.code).length !== MFA_RECOVERY_CODE_LENGTH) {
        ctx.addIssue({ code: 'custom', path: ['code'], message: v.mfaRecoveryFormat });
      }
      return;
    }
    if (!/^\d{6}$/.test(val.code)) {
      ctx.addIssue({ code: 'custom', path: ['code'], message: v.mfaTotpFormat });
    }
  });

/** Values from the two-factor form: the code, whether it is a recovery code, and whether to trust this device. */
export type MfaVerifyInput = z.infer<typeof mfaVerifySchema>;

/** Email address and the one-time code typed to verify it. */
export type EmailVerificationCodeInput = { email: string; code: string };

/**
 * Successful `POST /auth/email/send-code` response body (the `{ data }` envelope).
 *
 * `debug_verification_code` is a **local/TEST_MODE-only** echo of the freshly issued
 * code, present only when magnozy-be runs with `TEST_MODE` on (its `.refine()` forbids
 * that in production). Its mere presence is the gate: the SPA prefills the verify
 * step when it is there and does nothing when it is absent — so no client-side flag
 * is needed, and the field never reaches a real (mail-delivered / production) response.
 */
export const emailVerificationCodeSendResponseSchema = z.object({
  message: z.string().optional(),
  expires_in_seconds: z.number().optional(),
  resend_after_seconds: z.number().optional(),
  debug_verification_code: z.string().optional(),
});

/** Inferred type of {@link emailVerificationCodeSendResponseSchema} — the parsed `send-code` body. */
export type EmailVerificationCodeSendResponse = z.infer<
  typeof emailVerificationCodeSendResponseSchema
>;
