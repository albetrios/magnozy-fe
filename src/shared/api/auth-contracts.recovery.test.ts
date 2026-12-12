import { describe, expect, it } from 'vitest';

import {
  formatRecoveryCode,
  mfaVerifySchema,
  recoveryCodeValue,
} from './auth-contracts.ts';

describe('recovery code shape', () => {
  it('uppercases, strips, caps at 12 and groups in fours', () => {
    expect(formatRecoveryCode('ab cd-12_34efgh99')).toBe('ABCD-1234-EFGH');
    expect(formatRecoveryCode('abc')).toBe('ABC');
    expect(formatRecoveryCode('')).toBe('');
  });

  it('sends the characters without the dashes', () => {
    expect(recoveryCodeValue('ABCD-1234-EFGH')).toBe('ABCD1234EFGH');
  });

  it('asks for the full recovery code, and six digits for a TOTP code', () => {
    expect(
      mfaVerifySchema.safeParse({ code: 'ABCD-1234', useRecoveryCode: true }).success,
    ).toBe(false);
    expect(
      mfaVerifySchema.safeParse({ code: 'ABCD-1234-EFGH', useRecoveryCode: true })
        .success,
    ).toBe(true);
    expect(mfaVerifySchema.safeParse({ code: '12345' }).success).toBe(false);
    expect(mfaVerifySchema.safeParse({ code: '123456' }).success).toBe(true);
  });
});
