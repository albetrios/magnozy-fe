import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  useAudienceSegments,
  useRuleCounts,
  useSaveSegment,
} from './useAudienceSegments.ts';

const { listContacts } = vi.hoisted(() => ({ listContacts: vi.fn() }));
vi.mock('../../audience-api.ts', () => ({ listContacts }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const SEARCH = { q: '', tag: '', sort: 'recent', page: '' } as const;

describe('useAudienceSegments', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listContacts.mockReset();
  });

  it('lists the seeded segments and saves a new one', async () => {
    const { result } = renderHook(
      () => ({ list: useAudienceSegments('cha_hook'), save: useSaveSegment('cha_hook') }),
      { wrapper },
    );
    await waitFor(() => expect(result.current.list.data).toHaveLength(3));
    await act(async () => {
      await result.current.save.mutateAsync({
        name: 'Phones',
        rules: [{ kind: 'phone', value: 'has' }],
      });
    });
    await waitFor(() => expect(result.current.list.data).toHaveLength(4));
  });

  it('counts each rule set from the contacts estimate', async () => {
    listContacts.mockResolvedValue({
      rows: [],
      next: null,
      hasMore: false,
      estimatedTotal: 9,
    });
    const { result } = renderHook(
      () => useRuleCounts('cha_hook', SEARCH, [[], [{ kind: 'email', value: 'has' }]], 0),
      { wrapper },
    );
    await waitFor(() => expect(result.current).toEqual([9, 9]));
    expect(listContacts).toHaveBeenCalledTimes(2);
  });
});
