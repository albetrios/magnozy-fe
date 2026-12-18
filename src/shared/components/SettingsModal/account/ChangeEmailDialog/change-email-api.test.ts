import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { clearAccessToken, setAccessToken } from '@/shared/auth/token.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

// The REAL fetch client under the confirm — only the auth service is stubbed (full
// factory, same import-cycle reason as fetch-client.test.ts).
vi.mock('@/shared/auth/service.ts', () => ({
  forceLogout: vi.fn(),
  isRefreshUnanswered: vi.fn(),
  refreshAccessToken: vi.fn(),
}));
import { forceLogout, refreshAccessToken } from '@/shared/auth/service.ts';

import { changeEmailSchema, confirmEmailChange } from './change-email-api.ts';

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

describe('confirmEmailChange over the real fetch client', () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetAllMocks();
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const claims = btoa(JSON.stringify({ sub: 'user1', exp: 9999999999 }))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/={1,2}$/, '');
    setAccessToken(`eyJhbGciOiJIUzI1NiJ9.${claims}.dGVzdHNpZw`);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    clearAccessToken();
  });

  // #5: magnozy-be answers a wrong code 400 (it was 401, which refreshed the token,
  // sent the same wrong code again and then signed the person out).
  it('a wrong code is one 400 — no retry, no refresh, no sign-out', async () => {
    fetchMock.mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          error: { code: 'VALIDATION_ERROR', reason: 'code_wrong', tries_left: 4 },
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const error = await confirmEmailChange('000000').catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(HttpError);
    expect((error as HttpError).status).toBe(400);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(refreshAccessToken).not.toHaveBeenCalled();
    expect(forceLogout).not.toHaveBeenCalled();
  });
});
