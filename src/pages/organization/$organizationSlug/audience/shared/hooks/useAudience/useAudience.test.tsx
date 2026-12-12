import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { contactFixture } from '../../audience.fixtures.ts';
import {
  propertyKeyOf,
  propertyOptionsOf,
  useActiveChannelAccountId,
  useContacts,
} from './useAudience.ts';

const { listChannelAccounts, listContacts } = vi.hoisted(() => ({
  listChannelAccounts: vi.fn(),
  listContacts: vi.fn(),
}));
vi.mock('../../audience-api.ts', () => ({ listChannelAccounts, listContacts }));

const account = (id: string) => ({
  id,
  channel: 'instagram',
  display_name: id,
  profile_picture_url: null,
  connection_status: 'connected',
});

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useAudience', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    useChannelAccountStore.setState({ accountIdByOrganization: {} });
    listChannelAccounts.mockReset();
    listContacts.mockReset();
  });

  it('uses the device’s account, else the first', async () => {
    listChannelAccounts.mockResolvedValue([account('cha_a'), account('cha_b')]);
    const first = renderHook(() => useActiveChannelAccountId(), { wrapper });
    await waitFor(() => expect(first.result.current.accountId).toBe('cha_a'));
    useChannelAccountStore.setState({ accountIdByOrganization: { org_1: 'cha_b' } });
    const picked = renderHook(() => useActiveChannelAccountId(), { wrapper });
    await waitFor(() => expect(picked.result.current.accountId).toBe('cha_b'));
  });

  it('starts the list at the URL’s page cursor', async () => {
    listContacts.mockResolvedValue({
      rows: [contactFixture()],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    const { result } = renderHook(
      () => useContacts('cha_a', { has_email: 'true' }, 'c1'),
      {
        wrapper,
      },
    );
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(listContacts).toHaveBeenCalledWith('cha_a', { has_email: 'true' }, 'c1');
  });

  it('derives a property key and options', () => {
    expect(propertyKeyOf('Plan interest!')).toBe('plan_interest');
    expect(propertyKeyOf('42')).toBe('property');
    expect(propertyOptionsOf('Starter, Pro, , pro')).toEqual([
      { value: 'starter', label: 'Starter' },
      { value: 'pro', label: 'Pro' },
    ]);
  });
});
