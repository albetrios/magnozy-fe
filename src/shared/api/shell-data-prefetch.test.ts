import { afterEach, describe, expect, it, vi } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';

import { prefetchShellData } from './shell-data-prefetch.ts';

const listChannelAccounts = vi.hoisted(() => vi.fn());
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));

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
