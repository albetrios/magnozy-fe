import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearAccessToken, setAccessToken } from '@/shared/auth/token.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

// The REAL fetch client under the 2FA helpers — only the auth service is stubbed (full
// factory, same import-cycle reason as fetch-client.test.ts), so these prove what the
// network and the session see when magnozy-be refuses a code (#5): a 400 or a 404 is
// one request, never a refresh, a replay or a sign-out.
vi.mock('@/shared/auth/service.ts', () => ({
  forceLogout: vi.fn(),
  isRefreshUnanswered: vi.fn(),
  refreshAccessToken: vi.fn(),
}));
import { forceLogout, refreshAccessToken } from '@/shared/auth/service.ts';

import { confirmMfaEnrollment, disableMfa } from './mfa-api.ts';

function makeJwt(payload: Record<string, unknown>): string {
  const encode = (obj: Record<string, unknown>) =>
    btoa(JSON.stringify(obj))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/={1,2}$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.dGVzdHNpZw`;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('2FA helpers over the real fetch client', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetAllMocks();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    setAccessToken(makeJwt({ sub: 'user1', exp: 9999999999 }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearAccessToken();
  });

  it('a wrong set-up code is one 400 — no retry, no refresh, no sign-out', async () => {
    fetchMock.mockResolvedValueOnce(
      json(400, {
        error: {
          code: 'VALIDATION_ERROR',
          reason: 'mfa_code_wrong',
          detail: 'Wrong code',
        },
      }),
    );

    const error = await confirmMfaEnrollment('000000').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(refreshAccessToken).not.toHaveBeenCalled();
    expect(forceLogout).not.toHaveBeenCalled();
  });

  it('a method already gone (404) is "already off" — one DELETE, no sign-out', async () => {
    fetchMock
      .mockResolvedValueOnce(
        json(200, { data: [{ id: 'am_gone' }], meta: { request_id: 'req_list' } }),
      )
      .mockResolvedValueOnce(
        json(404, { error: { code: 'NOT_FOUND', reason: 'not_found' } }),
      );

    await expect(disableMfa()).resolves.toBe('alreadyOff');

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(refreshAccessToken).not.toHaveBeenCalled();
    expect(forceLogout).not.toHaveBeenCalled();
  });
});
