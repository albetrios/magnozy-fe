import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { clearAccessToken, setAccessToken } from '@/shared/auth/token.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import {
  ensureMyInvitations,
  myInvitationsQueryKey,
} from '@/shared/tenancy/my-invitations.ts';

import { prefetchShellData, startSignInReads } from './shell-data-prefetch.ts';

const { fetchAllPages, listChannelAccounts } = vi.hoisted(() => ({
  fetchAllPages: vi.fn(),
  listChannelAccounts: vi.fn(),
}));
vi.mock('@/shared/api/fetch-all-pages.ts', () => ({ fetchAllPages }));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));

function tokenFor(org: string | null): string {
  return `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ org })).replaceAll('=', '')}.c2ln`;
}

describe('prefetchShellData', () => {
  afterEach(() => {
    queryClient.clear();
    listChannelAccounts.mockReset();
  });

  it('fills the accounts entry the shell hook reads', async () => {
    listChannelAccounts.mockResolvedValue([]);
    await expect(prefetchShellData('org_a')).resolves.toBeUndefined();
    expect(queryClient.getQueryData(channelAccountQueryKeys.list('org_a'))).toEqual([]);
  });

  it('swallows a failed read, so the shell loader never fails on its warm-up', async () => {
    // A 4xx is not retried (queryClient's retry rule), so the rejection settles at once.
    listChannelAccounts.mockRejectedValue(
      new HttpError('Forbidden', 403, '/channel-accounts', 'GET', {}),
    );
    await expect(prefetchShellData('org_a')).resolves.toBeUndefined();
    expect(listChannelAccounts).toHaveBeenCalledTimes(1);
    expect(
      queryClient.getQueryData(channelAccountQueryKeys.list('org_a')),
    ).toBeUndefined();
  });
});

describe('startSignInReads', () => {
  beforeEach(() => {
    fetchAllPages.mockReset().mockResolvedValue([]);
    listChannelAccounts.mockReset().mockResolvedValue([]);
  });

  afterEach(() => {
    queryClient.clear();
    clearAccessToken();
  });

  it('reads the invitations and the accounts of the organization the token names', async () => {
    setAccessToken(tokenFor('org_a'));
    await startSignInReads(tokenFor('org_a'));

    expect(queryClient.getQueryData(myInvitationsQueryKey)).toEqual([]);
    expect(queryClient.getQueryData(channelAccountQueryKeys.list('org_a'))).toEqual([]);
  });

  it('is joined by the landing decision, which sends no second request', async () => {
    setAccessToken(tokenFor(null));
    const reads = startSignInReads(tokenFor(null));

    await expect(ensureMyInvitations()).resolves.toEqual([]);
    await reads;

    expect(fetchAllPages).toHaveBeenCalledOnce();
  });

  it('reads no accounts for a token that names no organization', async () => {
    setAccessToken(tokenFor(null));
    await startSignInReads(tokenFor(null));

    expect(fetchAllPages).toHaveBeenCalledOnce();
    expect(listChannelAccounts).not.toHaveBeenCalled();
  });

  it('reads nothing once a newer sign-in holds the token', async () => {
    setAccessToken(tokenFor('org_b'));
    await startSignInReads(tokenFor('org_a'));

    expect(fetchAllPages).not.toHaveBeenCalled();
    expect(listChannelAccounts).not.toHaveBeenCalled();
  });

  it('leaves a failed read to the later readers', async () => {
    fetchAllPages.mockRejectedValue(
      new HttpError('Forbidden', 403, '/users/me/membership-invitations', 'GET', {}),
    );
    setAccessToken(tokenFor(null));

    await expect(startSignInReads(tokenFor(null))).resolves.toBeUndefined();
  });
});
