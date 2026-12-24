import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { clearAccessToken, setAccessToken } from '@/shared/auth/token.ts';

import { ensureMyInvitations, myInvitationsQueryKey } from './my-invitations.ts';
import {
  dropSignInInvitations,
  dropSignInReads,
  startSignInReads,
} from './sign-in-reads.ts';

const { fetchAllPages, listChannelAccounts } = vi.hoisted(() => ({
  fetchAllPages: vi.fn(),
  listChannelAccounts: vi.fn(),
}));
vi.mock('@/shared/api/fetch-all-pages.ts', () => ({ fetchAllPages }));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));

function tokenFor(org: string | null): string {
  return `eyJhbGciOiJIUzI1NiJ9.${btoa(JSON.stringify({ org })).replaceAll('=', '')}.c2ln`;
}

describe('sign-in reads', () => {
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
    startSignInReads(tokenFor('org_a'));

    expect(fetchAllPages).toHaveBeenCalledOnce();
    await vi.waitFor(() =>
      expect(queryClient.getQueryData(channelAccountQueryKeys.list('org_a'))).toEqual([]),
    );
  });

  it('is joined by the landing decision, which sends no second request', async () => {
    setAccessToken(tokenFor(null));
    startSignInReads(tokenFor(null));

    await expect(ensureMyInvitations()).resolves.toEqual([]);

    expect(fetchAllPages).toHaveBeenCalledOnce();
  });

  it('reads no accounts for a token that names no organization', async () => {
    setAccessToken(tokenFor(null));
    startSignInReads(tokenFor(null));

    await import('@/shared/api/shell-data-prefetch.ts');
    await Promise.resolve();
    expect(listChannelAccounts).not.toHaveBeenCalled();
  });

  it('reads no accounts once a newer sign-in holds the token', async () => {
    setAccessToken(tokenFor('org_a'));
    startSignInReads(tokenFor('org_a'));
    setAccessToken(tokenFor('org_b'));

    await import('@/shared/api/shell-data-prefetch.ts');
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(listChannelAccounts).not.toHaveBeenCalled();
  });

  it('forgets the previous person’s invitations and keeps the accounts', () => {
    queryClient.setQueryData(myInvitationsQueryKey, []);
    queryClient.setQueryData(channelAccountQueryKeys.list('org_a'), []);

    dropSignInInvitations();

    expect(queryClient.getQueryData(myInvitationsQueryKey)).toBeUndefined();
    expect(queryClient.getQueryData(channelAccountQueryKeys.list('org_a'))).toEqual([]);
  });

  it('forgets both after a failed sign-in', () => {
    queryClient.setQueryData(myInvitationsQueryKey, []);
    queryClient.setQueryData(channelAccountQueryKeys.list('org_a'), []);

    dropSignInReads();

    expect(queryClient.getQueryData(myInvitationsQueryKey)).toBeUndefined();
    expect(
      queryClient.getQueryData(channelAccountQueryKeys.list('org_a')),
    ).toBeUndefined();
  });
});
