import { afterEach, describe, expect, it } from 'vitest';

import { queryClient } from '@/core/http/queryClient.ts';
import { billingQueryKeys } from '@/shared/api/billing-query-keys.ts';
import { orgQueryKeys } from '@/shared/api/organization-query-keys.ts';

import { meContextQueryKey } from './me-context.ts';
import { myOrganizationsQueryKey } from './my-organization-summaries.ts';
import {
  cancelOrganizationQueries,
  isOrganizationQuery,
  removeOrganizationQueries,
} from './organization-queries.ts';

const ORGANIZATION = 'org_tenantaaaaaaaaaaaaaaaa';
const OTHER_ORGANIZATION = 'org_tenantbbbbbbbbbbbbbbbb';

afterEach(() => {
  queryClient.clear();
});

describe('organization-queries', () => {
  it('knows a key by the organization it carries, wherever the key puts it', () => {
    expect(
      isOrganizationQuery(
        { queryKey: ['app', 'contacts', ORGANIZATION, 'list'] },
        ORGANIZATION,
      ),
    ).toBe(true);
    expect(
      isOrganizationQuery({ queryKey: orgQueryKeys.members(ORGANIZATION) }, ORGANIZATION),
    ).toBe(true);
    expect(
      isOrganizationQuery(
        { queryKey: billingQueryKeys.activeSubscription(ORGANIZATION) },
        ORGANIZATION,
      ),
    ).toBe(true);
    expect(
      isOrganizationQuery(
        { queryKey: orgQueryKeys.members(OTHER_ORGANIZATION) },
        ORGANIZATION,
      ),
    ).toBe(false);
    expect(isOrganizationQuery({ queryKey: meContextQueryKey }, ORGANIZATION)).toBe(
      false,
    );
  });

  it('drops one organization’s cache and nothing else', () => {
    queryClient.setQueryData(['app', 'contacts', ORGANIZATION, 'list'], ['contact']);
    queryClient.setQueryData(['app', 'contacts', OTHER_ORGANIZATION, 'list'], ['other']);
    queryClient.setQueryData(myOrganizationsQueryKey, []);

    removeOrganizationQueries(ORGANIZATION);

    expect(
      queryClient.getQueryData(['app', 'contacts', ORGANIZATION, 'list']),
    ).toBeUndefined();
    expect(
      queryClient.getQueryData(['app', 'contacts', OTHER_ORGANIZATION, 'list']),
    ).toEqual(['other']);
    expect(queryClient.getQueryData(myOrganizationsQueryKey)).toEqual([]);
  });

  it('cancels one organization’s reads in flight, keeping what they already had', async () => {
    const key = ['app', 'contacts', ORGANIZATION, 'list'];
    queryClient.setQueryData(key, ['cached']);
    let answer: (rows: string[]) => void = (_rows) => undefined;
    const read = queryClient.fetchQuery({
      queryKey: key,
      staleTime: 0,
      queryFn: () =>
        new Promise<string[]>((resolve) => {
          answer = resolve;
        }),
    });

    cancelOrganizationQueries(ORGANIZATION);
    answer(['late answer']);

    await expect(read).resolves.toEqual(['cached']);
    expect(queryClient.getQueryData(key)).toEqual(['cached']);
  });

  it('cancels nothing without an organization', () => {
    expect(() => cancelOrganizationQueries(null)).not.toThrow();
  });
});
