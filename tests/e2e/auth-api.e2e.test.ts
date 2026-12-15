import { type APIRequestContext, expect, test } from '@playwright/test';

import {
  AUTH_EMAIL_CODE_LOGIN_PATH,
  AUTH_EMAIL_CODE_SEND_PATH,
} from '@/tests/utils/auth-api-paths.ts';
import { probeLiveDeployment } from '@/tests/utils/e2e-deployment-mode.ts';
import { e2eTeamOrgProfile } from '@/tests/utils/e2e-faker.ts';
import {
  createSessionViaEmailCode,
  e2eAuthHeaders,
  uniqueE2eEmail,
} from '@/tests/utils/e2e-session.ts';

/**
 * Auth API contracts against magnozy-be on http://localhost:3000.
 */
const HOST = 'http://localhost:3000';

let api: APIRequestContext;

test.beforeAll(async ({ playwright }) => {
  api = await playwright.request.newContext({ baseURL: HOST });
});

test.afterAll(async () => {
  await api?.dispose();
});

test.describe('magnozy-be server — auth & tenancy contracts', () => {
  test.describe.configure({ mode: 'serial' });

  /** Whether a new account gets a personal workspace here — a team-only deployment gives none. */
  let personalWorkspaces = true;

  test.beforeAll(async () => {
    const { accessToken } = await createSessionViaEmailCode(api);
    personalWorkspaces = (await probeLiveDeployment(api, accessToken)).flags
      .personalOrganizations;
  });

  test('[+] email send-code returns uniform 200 + request_id', async () => {
    const email = uniqueE2eEmail();
    const res = await api.post(AUTH_EMAIL_CODE_SEND_PATH, {
      data: { email },
      headers: e2eAuthHeaders(),
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.data.message).toBeTruthy();
    expect(body.data.expires_in_seconds).toBeGreaterThan(0);
    expect(body.meta.request_id).toBeTruthy();
  });

  test('[+] email login returns access_token + session_id + request_id', async () => {
    const { accessToken } = await createSessionViaEmailCode(api);
    expect(accessToken).toBeTruthy();
  });

  test('[+] me/context exposes the auto-created PERSONAL org (status ACTIVE)', async () => {
    test.skip(!personalWorkspaces, 'personal workspaces are off on this deployment');
    const { accessToken } = await createSessionViaEmailCode(api);
    const ctx = await api.get('/api/v1/auth/me/context', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(ctx.status()).toBe(200);
    const { data } = await ctx.json();
    expect(data.active_organization.type).toBe('PERSONAL');
    expect(data.active_organization.status).toBe('ACTIVE');
    expect(data.user.personal_organization_id).toBe(data.active_organization.id);
    expect(Array.isArray(data.my_permissions)).toBe(true);
  });

  test('[+] me/context has no workspace until an organization is made (team-only)', async () => {
    test.skip(
      personalWorkspaces,
      'this deployment gives a new account a personal workspace',
    );
    const { accessToken } = await createSessionViaEmailCode(api);
    const ctx = await api.get('/api/v1/auth/me/context', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(ctx.status()).toBe(200);
    const { data } = await ctx.json();
    expect(data.active_organization).toBeNull();
    expect(data.user.personal_organization_id ?? null).toBeNull();
  });

  // The workspace list lives at /users/me/organizations (me/context carries none). It is the
  // team chooser: magnozy-be never lists the personal organization there (me/context names it).
  test('[+] list my organizations leaves the personal org out', async () => {
    test.skip(!personalWorkspaces, 'personal workspaces are off on this deployment');
    const { accessToken } = await createSessionViaEmailCode(api);
    const list = await api.get('/api/v1/users/me/organizations', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect(list.status()).toBe(200);
    const { data } = (await list.json()) as { data: Array<{ type: string }> };
    expect(data.some((org) => org.type === 'PERSONAL')).toBe(false);
  });

  test('[+] switch-to-personal re-mints an access token', async () => {
    test.skip(!personalWorkspaces, 'personal workspaces are off on this deployment');
    const { accessToken } = await createSessionViaEmailCode(api);
    const sw = await api.post('/api/v1/auth/switch-to-personal', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    expect([200]).toContain(sw.status());
    expect((await sw.json()).data.access_token).toBeTruthy();
  });

  // A well-formed (six-digit) wrong code reaches the comparison: 401 `code_wrong`. A malformed one
  // is refused earlier as a 400 — workflows.e2e.test.ts covers that.
  test('[-] email login with bad code → 401 + error envelope', async () => {
    const email = uniqueE2eEmail();
    await api.post(AUTH_EMAIL_CODE_SEND_PATH, {
      data: { email },
      headers: e2eAuthHeaders(),
    });
    const res = await api.post(AUTH_EMAIL_CODE_LOGIN_PATH, {
      data: { email, code: '000000' },
      headers: e2eAuthHeaders(),
    });
    expect(res.status()).toBe(401);
    expect((await res.json()).error).toBeTruthy();
  });

  test('[-] me/context without a Bearer token → 401', async () => {
    expect((await api.get('/api/v1/auth/me/context')).status()).toBe(401);
  });

  test('[-] protected tenancy route without auth → 401', async () => {
    expect((await api.get('/api/v1/tenancy/organizations/by-slug/acme')).status()).toBe(
      401,
    );
  });

  test('[-] switch to a non-member organization → 403/404', async () => {
    const { accessToken } = await createSessionViaEmailCode(api);
    const sw = await api.post('/api/v1/auth/switch-to-organization', {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { organization_id: 'org_zzzzzzzzzzzzzzzzzzzzz' },
    });
    expect([403, 404]).toContain(sw.status());
  });

  test('[-] refresh without the session cookie → 403', async () => {
    expect((await api.post('/api/v1/auth/refresh')).status()).toBe(403);
  });

  test('[+] switch into a team you own re-mints a token scoped to it', async () => {
    const { accessToken } = await createSessionViaEmailCode(api);
    const { name, slug } = e2eTeamOrgProfile({ label: 'owned' });
    const create = await api.post('/api/v1/tenancy/organizations', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-Idempotency-Key': crypto.randomUUID(),
      },
      data: { name, slug },
    });
    expect(create.status()).toBe(200);
    const orgId = (await create.json()).data.id;

    const sw = await api.post('/api/v1/auth/switch-to-organization', {
      headers: { Authorization: `Bearer ${accessToken}` },
      data: { organization_id: orgId },
    });
    expect([200]).toContain(sw.status());
    const teamToken = (await sw.json()).data.access_token;

    const ctx = await api.get('/api/v1/auth/me/context', {
      headers: { Authorization: `Bearer ${teamToken}` },
    });
    expect((await ctx.json()).data.active_organization.id).toBe(orgId);
  });

  test('[+] oauth providers lists exactly the configured social logins', async () => {
    // magnozy-be lists only the providers it has keys for (AT14): none in CI and local E2E. So the
    // contract checked is that the list and the sign-in start agree — a listed provider starts
    // (200), an unlisted one reads as unknown (404) — not that Google is configured.
    const res = await api.get('/api/v1/auth/oauth/providers');
    expect(res.status()).toBe(200);
    const providers = ((await res.json()) as { data: { providers: string[] } }).data
      .providers;
    const supported = ['google', 'apple'];
    expect(new Set(providers).size).toBe(providers.length);
    for (const provider of providers) expect(supported).toContain(provider);
    for (const provider of supported) {
      const start = await api.get(`/api/v1/auth/oauth/${provider}`);
      expect(start.status(), provider).toBe(providers.includes(provider) ? 200 : 404);
    }
  });

  test('[+] email send-code responds uniformly (no account enumeration)', async () => {
    // A code was just sent to the known address (its sign-in), so it is inside magnozy-be's
    // per-address resend cooldown. The unknown address is put in the same place (one send),
    // then both are compared inside the cooldown and again once it has passed.
    test.slow();
    const send = (address: string) =>
      api.post(AUTH_EMAIL_CODE_SEND_PATH, {
        data: { email: address },
        headers: e2eAuthHeaders(),
      });
    type Answer = {
      data?: { message: string };
      error?: { reason: string; detail: string; retry_after_seconds: number };
    };
    const email = uniqueE2eEmail();
    await createSessionViaEmailCode(api, email);
    const unknownEmail = uniqueE2eEmail();
    const unknownFirst = await send(unknownEmail);
    expect(unknownFirst.status()).toBe(200);

    const knownSoon = await send(email);
    const unknownSoon = await send(unknownEmail);
    expect(knownSoon.status()).toBe(429);
    expect(unknownSoon.status()).toBe(429);
    const knownSoonBody = (await knownSoon.json()) as Answer;
    const unknownSoonBody = (await unknownSoon.json()) as Answer;
    expect(knownSoonBody.error?.reason).toBe('code_resend_too_soon');
    expect(unknownSoonBody.error?.reason).toBe(knownSoonBody.error?.reason);
    expect(unknownSoonBody.error?.detail).toBe(knownSoonBody.error?.detail);

    await new Promise((resolve) =>
      setTimeout(resolve, ((knownSoonBody.error?.retry_after_seconds ?? 60) + 1) * 1000),
    );
    const known = await send(email);
    expect(known.status()).toBe(200);
    const knownBody = (await known.json()) as Answer;
    const unknownBody = (await unknownFirst.json()) as Answer;
    expect(knownBody.data?.message).toBe(unknownBody.data?.message);
  });

  test('[-] email send-code with malformed address → 4xx', async () => {
    const res = await api.post(AUTH_EMAIL_CODE_SEND_PATH, {
      data: { email: 'not-an-email' },
      headers: e2eAuthHeaders(),
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });

  test('[-] email login without a prior send-code → 401', async () => {
    const res = await api.post(AUTH_EMAIL_CODE_LOGIN_PATH, {
      data: { email: uniqueE2eEmail(), code: '123456' },
      headers: e2eAuthHeaders(),
    });
    expect(res.status()).toBe(401);
  });

  test('[-] me/context with Basic auth scheme → 401', async () => {
    const { accessToken } = await createSessionViaEmailCode(api);
    const res = await api.get('/api/v1/auth/me/context', {
      headers: { Authorization: `Basic ${accessToken}` },
    });
    expect(res.status()).toBe(401);
  });

  test('[-] send-code with a missing email field → 4xx validation envelope', async () => {
    const res = await api.post(AUTH_EMAIL_CODE_SEND_PATH, {
      data: {},
      headers: e2eAuthHeaders(),
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
    const body = await res.json();
    expect(body.error).toBeTruthy();
    expect(body.meta.request_id).toBeTruthy();
  });

  test('[-] email login with a missing code field → 4xx validation', async () => {
    const res = await api.post(AUTH_EMAIL_CODE_LOGIN_PATH, {
      data: { email: uniqueE2eEmail() },
      headers: e2eAuthHeaders(),
    });
    expect(res.status()).toBeGreaterThanOrEqual(400);
    expect(res.status()).toBeLessThan(500);
  });

  test('[-] me/context with a garbage Bearer token → 401', async () => {
    const res = await api.get('/api/v1/auth/me/context', {
      headers: { Authorization: 'Bearer garbage.token.value' },
    });
    expect(res.status()).toBe(401);
  });

  test('[-] unknown /api/v1 route → 404 with uniform error envelope', async () => {
    const res = await api.get('/api/v1/this-route-does-not-exist-xyz');
    expect(res.status()).toBe(404);
    const body = await res.json();
    // Same envelope shape as every other error: { error, meta.request_id }.
    expect(body.error.code).toBe('not_found');
    expect(body.meta.request_id).toBeTruthy();
  });

  test('[-] logout twice on the same token → second call still safe', async () => {
    const { accessToken } = await createSessionViaEmailCode(api);
    const auth = { Authorization: `Bearer ${accessToken}` };
    expect((await api.post('/api/v1/auth/logout', { headers: auth })).status()).toBe(200);
    expect((await api.get('/api/v1/auth/me/context', { headers: auth })).status()).toBe(
      401,
    );
    const second = await api.post('/api/v1/auth/logout', { headers: auth });
    expect(second.status()).toBeLessThan(500);
  });
});
