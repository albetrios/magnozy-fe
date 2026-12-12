import { describe, expect, it } from 'vitest';

import { changeEmailSchema } from './change-email-api.ts';

describe('changeEmailSchema', () => {
  it('trims and lower-cases a valid address', () => {
    expect(changeEmailSchema.parse({ email: '  Nora@Studio.com ' }).email).toBe(
      'nora@studio.com',
    );
  });

  it('refuses a malformed address', () => {
    expect(changeEmailSchema.safeParse({ email: 'nora@' }).success).toBe(false);
  });
});
