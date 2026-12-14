import { describe, expect, it } from 'vitest';

import { looksLikeEmail } from './auth-email-shape.ts';

describe('looksLikeEmail', () => {
  it.each(['you@studio.com', 'a.b+c@mail.example.co', 'x@b.cd.e'])(
    'accepts %s',
    (value) => {
      expect(looksLikeEmail(value)).toBe(true);
    },
  );

  it.each([
    '',
    'you',
    'you@',
    '@studio.com',
    'you@studio',
    'you@studio.c',
    'a@b@c.com',
    'you @studio.com',
    'you@.com',
  ])('rejects %j', (value) => {
    expect(looksLikeEmail(value)).toBe(false);
  });
});
