import { describe, expect, it } from 'vitest';

import { MFA_CODE_WRONG_REASON } from '@/shared/api/mfa-api.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

import { mfaErrorMessage } from './mfa-error-message.ts';

const refusal = (status: number, reason: string, retryAfter?: number) =>
  new HttpError(
    'x',
    status,
    '/auth/mfa/login',
    'POST',
    { error: { reason } },
    retryAfter,
  );

describe('mfaErrorMessage', () => {
  it('says a wrong code and a wrong recovery code in their own words', () => {
    expect(mfaErrorMessage(refusal(401, 'mfa_code_wrong'), false)).toBe(
      "That code isn't right. Try again.",
    );
    expect(mfaErrorMessage(refusal(401, 'mfa_code_wrong'), true)).toBe(
      "That recovery code isn't right. Try another.",
    );
  });

  it("reads the wrong-code reason from mfa-api, magnozy-be's `mfa_code_wrong`", () => {
    expect(MFA_CODE_WRONG_REASON).toBe('mfa_code_wrong');
    expect(mfaErrorMessage(refusal(401, MFA_CODE_WRONG_REASON), false)).toBe(
      "That code isn't right. Try again.",
    );
  });

  it('names the lockout, with the minutes when the server gives them', () => {
    expect(mfaErrorMessage(refusal(429, 'mfa_locked'), false)).toBe(
      'Too many tries. Use a recovery code or wait.',
    );
    expect(mfaErrorMessage(refusal(429, 'mfa_locked', 600), false)).toBe(
      'Too many tries. Use a recovery code or try again in 10 min.',
    );
  });
});
