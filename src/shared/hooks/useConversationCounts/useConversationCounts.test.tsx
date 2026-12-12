import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { useConversationCounts } from './useConversationCounts.ts';

const { getConversationCounts } = vi.hoisted(() => ({ getConversationCounts: vi.fn() }));
vi.mock('@/shared/api/conversation-counts-api.ts', () => ({
  getConversationCounts,
  conversationCountsQueryKey: (organizationId: string | null) =>
    ['inbox', organizationId, 'counts'] as const,
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('useConversationCounts', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    getConversationCounts.mockReset();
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

  it('never asks when disabled', () => {
    renderHook(() => useConversationCounts({ enabled: false }), { wrapper });
    expect(getConversationCounts).not.toHaveBeenCalled();
  });
});
