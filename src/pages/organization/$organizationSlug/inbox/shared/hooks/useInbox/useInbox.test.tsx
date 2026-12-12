import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { conversationFixture } from '../../inbox.fixtures.ts';
import {
  conversationHandle,
  useConversationCounts,
  useConversations,
} from './useInbox.ts';

const { listConversations, getConversationCounts } = vi.hoisted(() => ({
  listConversations: vi.fn(),
  getConversationCounts: vi.fn(),
}));
vi.mock('../../inbox-api.ts', () => ({ listConversations, getConversationCounts }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useInbox', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listConversations.mockReset();
    getConversationCounts.mockReset();
  });

  it('names a conversation by username, else full name', () => {
    expect(conversationHandle(conversationFixture())).toBe('@sunny');
    expect(
      conversationHandle(
        conversationFixture({
          contact: {
            id: 'ct_1',
            username: null,
            full_name: 'Sun',
            profile_picture_url: null,
          },
        }),
      ),
    ).toBe('Sun');
  });

  it('lists a filter through the API', async () => {
    listConversations.mockResolvedValue({
      rows: [conversationFixture()],
      next: null,
      hasMore: false,
    });
    const { result } = renderHook(() => useConversations('mine', ''), { wrapper });
    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(listConversations).toHaveBeenCalledWith('mine', '', undefined);
  });

  it('reads the badge counts', async () => {
    getConversationCounts.mockResolvedValue({
      unread: 1,
      mine: 2,
      unassigned: 3,
      waiting_on_us: 0,
    });
    const { result } = renderHook(() => useConversationCounts(), { wrapper });
    await waitFor(() => expect(result.current.data?.mine).toBe(2));
  });
});
