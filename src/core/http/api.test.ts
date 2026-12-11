import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));
import { apiClient } from '@/core/http/fetch-client.ts';

import { api, buildApiPath } from './api.ts';

describe('buildApiPath', () => {
  it('adds /api/v1 and fills each path parameter, encoded', () => {
    expect(
      buildApiPath('/tenancy/organization/memberships/{membership_id}/restore', {
        membership_id: 'mem_k7x9m2pqr4w8n1v3a1b2c',
      }),
    ).toBe('/api/v1/tenancy/organization/memberships/mem_k7x9m2pqr4w8n1v3a1b2c/restore');
    expect(buildApiPath('/tenancy/organizations/by-slug/{slug}', { slug: 'a b/c' })).toBe(
      '/api/v1/tenancy/organizations/by-slug/a%20b%2Fc',
    );
  });

  it('throws when a path parameter has no value', () => {
    expect(() => buildApiPath('/tenancy/organization/roles/{role_id}', {})).toThrow(
      'no value for path parameter "role_id"',
    );
    expect(() =>
      buildApiPath('/tenancy/organization/roles/{role_id}', { role_id: '' }),
    ).toThrow();
  });

  it('writes the query: empty values dropped, lists comma-joined, flags and numbers as text', () => {
    expect(
      buildApiPath('/tenancy/organization/memberships', undefined, {
        status: ['active', 'invited'],
        q: '',
        owner_id: undefined,
        team_id: null,
        is_pending: true,
        limit: 50,
        tags: [],
      }),
    ).toBe(
      '/api/v1/tenancy/organization/memberships?status=active%2Cinvited&is_pending=true&limit=50',
    );
  });

  it('leaves the path bare when nothing is in the query', () => {
    expect(
      buildApiPath('/tenancy/organization/memberships', undefined, { q: undefined }),
    ).toBe('/api/v1/tenancy/organization/memberships');
  });
});

describe('api', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('get builds the path from params and query and answers what apiClient answers', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [{ id: 'mem_x' }] });

    const answer = await api.get('/tenancy/organization/memberships', {
      query: { status: 'new', limit: 50 },
    });

    expect(apiClient.get).toHaveBeenCalledWith(
      '/api/v1/tenancy/organization/memberships?status=new&limit=50',
    );
    expect(answer).toEqual({ data: [{ id: 'mem_x' }] });
  });

  it('get takes no init when the route needs none', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] });

    await api.get('/tenancy/organization');

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/tenancy/organization');
  });

  it('get and post hand a caller’s signal to apiClient, so the read or write can be cancelled (G-4)', async () => {
    vi.mocked(apiClient.get).mockResolvedValue({ data: [] });
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });
    const { signal } = new AbortController();

    await api.get('/tenancy/organization', { signal });
    await api.post('/billing/subscriptions/{subscription_id}/cancel', {
      params: { subscription_id: 'sub_x' },
      body: { cancel_reason: 'too_expensive' },
      signal,
    });

    expect(apiClient.get).toHaveBeenCalledWith('/api/v1/tenancy/organization', {
      signal,
    });
    expect(apiClient.post).toHaveBeenCalledWith(
      '/api/v1/billing/subscriptions/sub_x/cancel',
      { cancel_reason: 'too_expensive' },
      { signal },
    );
  });

  it("post sends the body and the action's idempotency key", async () => {
    vi.mocked(apiClient.post).mockResolvedValue({ data: {} });

    await api.post('/billing/subscriptions/{subscription_id}/cancel', {
      params: { subscription_id: 'sub_x' },
      body: { cancel_reason: 'too_expensive' },
      idempotencyKey: 'action-key-0001',
    });

    expect(apiClient.post).toHaveBeenCalledWith(
      '/api/v1/billing/subscriptions/sub_x/cancel',
      { cancel_reason: 'too_expensive' },
      { idempotencyKey: 'action-key-0001' },
    );
  });

  it('patch and put send their bodies; without a key apiClient mints one', async () => {
    vi.mocked(apiClient.patch).mockResolvedValue({ data: {} });
    vi.mocked(apiClient.put).mockResolvedValue({ data: {} });

    await api.patch('/tenancy/organization/roles/{role_id}', {
      params: { role_id: 'role_x' },
      body: { notes: 'n' },
    });
    await api.put('/users/me/presence', { body: { presence: 'busy' } });

    expect(apiClient.patch).toHaveBeenCalledWith(
      '/api/v1/tenancy/organization/roles/role_x',
      { notes: 'n' },
      undefined,
    );
    expect(apiClient.put).toHaveBeenCalledWith(
      '/api/v1/users/me/presence',
      { presence: 'busy' },
      undefined,
    );
  });

  it('delete sends the reason and the note on the query', async () => {
    vi.mocked(apiClient.delete).mockResolvedValue({ data: undefined });

    await api.delete('/tenancy/organization/roles/{role_id}', {
      params: { role_id: 'role_x' },
      reason: 'other',
      note: 'entered twice',
    });
    await api.delete('/tenancy/organization/roles/{role_id}', {
      params: { role_id: 'role_y' },
      reason: 'duplicate',
    });

    expect(apiClient.delete).toHaveBeenNthCalledWith(
      1,
      '/api/v1/tenancy/organization/roles/role_x?reason=other&note=entered+twice',
      undefined,
    );
    expect(apiClient.delete).toHaveBeenNthCalledWith(
      2,
      '/api/v1/tenancy/organization/roles/role_y?reason=duplicate',
      undefined,
    );
  });
});
