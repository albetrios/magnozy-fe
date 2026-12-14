import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import { callbackFailureReason, hasProviderAnswer } from './callback-failure-reason.ts';

describe('callbackFailureReason', () => {
  it('reads a provider denial from the URL', () => {
    expect(callbackFailureReason(null, '?error=access_denied')).toBe('access_denied');
    expect(callbackFailureReason(null, '?error=user_cancelled_authorize')).toBe(
      'access_denied',
    );
    expect(callbackFailureReason(null, '?reason=oauth_cancelled')).toBe('access_denied');
  });

  it('maps a spent or foreign state to invalid_state', () => {
    expect(callbackFailureReason(null, '?reason=oauth_expired')).toBe('invalid_state');
    const refusal = new HttpError(
      'Unauthorized',
      401,
      '/auth/oauth/google/callback',
      'GET',
      {
        error: { code: 'UNAUTHORIZED', reason: 'oauth_expired' },
      },
    );
    expect(callbackFailureReason(refusal, '?code=abc&state=s')).toBe('invalid_state');
  });

  it('falls back to server_error', () => {
    expect(callbackFailureReason(new Error('boom'), '?code=abc&state=s')).toBe(
      'server_error',
    );
  });
});

describe('hasProviderAnswer', () => {
  it('is false for a bare visit', () => {
    expect(hasProviderAnswer('')).toBe(false);
  });

  it('is true when the provider sent a code or an error', () => {
    expect(hasProviderAnswer('?code=abc')).toBe(true);
    expect(hasProviderAnswer('?error=access_denied')).toBe(true);
  });
});
