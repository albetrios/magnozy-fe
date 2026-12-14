import { afterEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

const { getMock } = vi.hoisted(() => ({ getMock: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get: getMock } }));

import {
  clearMfaHandoff,
  readMfaChallenge,
  readMfaHandoff,
  stashMfaHandoff,
} from './mfa-handoff.ts';

describe('mfa-handoff', () => {
  afterEach(() => {
    clearMfaHandoff();
    getMock.mockReset();
  });

  it('round-trips the MFA session token and redirect target', () => {
    stashMfaHandoff('mfa_sess_1', '/organization/acme/dashboard');
    expect(readMfaHandoff()).toEqual({
      mfaSessionToken: 'mfa_sess_1',
      redirect: '/organization/acme/dashboard',
    });
  });

  it('clears stored handoff data', () => {
    stashMfaHandoff('mfa_sess_2', '/');
    clearMfaHandoff();
    expect(readMfaHandoff()).toEqual({ mfaSessionToken: '' });
  });
});

describe('readMfaChallenge', () => {
  afterEach(() => {
    getMock.mockReset();
  });

  it('reads the pending step from the challenge route', async () => {
    getMock.mockResolvedValue({
      data: {
        methods: ['totp', 'recovery_code'],
        expires_at: '2026-12-14T10:05:00.000Z',
      },
    });
    await expect(readMfaChallenge()).resolves.toEqual({
      methods: ['totp', 'recovery_code'],
      expiresAt: '2026-12-14T10:05:00.000Z',
    });
    expect(getMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/mfa\/challenge$/),
    );
  });

  it('answers null when no step is pending', async () => {
    getMock.mockRejectedValue(
      new HttpError('Not found', 404, '/auth/mfa/challenge', 'GET', {
        error: { reason: 'mfa_challenge_not_found' },
      }),
    );
    await expect(readMfaChallenge()).resolves.toBeNull();
  });

  it('passes any other failure on', async () => {
    getMock.mockRejectedValue(
      new HttpError('Too many', 429, '/auth/mfa/challenge', 'GET'),
    );
    await expect(readMfaChallenge()).rejects.toThrow('Too many');
  });
});
