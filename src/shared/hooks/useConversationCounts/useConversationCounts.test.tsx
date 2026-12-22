import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HTTP } from '@/core/config/constants.ts';
import type * as CountsApi from '@/shared/api/conversation-counts-api.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { useConversationCounts, usePauseCountsPoll } from './useConversationCounts.ts';

const { getConversationCounts } = vi.hoisted(() => ({ getConversationCounts: vi.fn() }));
vi.mock('@/shared/api/conversation-counts-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof CountsApi>()),
  getConversationCounts,
}));

const COUNTS = { unread: 1, mine: 2, unassigned: 3, waiting_on_us: 0 };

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
    getConversationCounts.mockResolvedValue(COUNTS);
    const { result } = renderHook(() => useConversationCounts(), { wrapper });
    await waitFor(() => expect(result.current.data?.mine).toBe(2));
  });

  it('never asks when disabled', () => {
    renderHook(() => useConversationCounts({ enabled: false }), { wrapper });
    expect(getConversationCounts).not.toHaveBeenCalled();
  });

  describe('stays live (#62)', () => {
    /** The app's query defaults (`queryClient.ts`): five minutes fresh, no refetch on focus. */
    function appWrapper({ children }: { children: ReactNode }) {
      const client = new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            staleTime: HTTP.STALE_TIME,
            refetchOnWindowFocus: false,
          },
        },
      });
      return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    }

    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      getConversationCounts.mockResolvedValue(COUNTS);
    });
    afterEach(() => {
      focusManager.setFocused(undefined);
      vi.useRealTimers();
    });

    it('reads the counts again on the inbox poll, every 15 seconds', async () => {
      renderHook(() => useConversationCounts(), { wrapper: appWrapper });
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(1));
      await act(() => vi.advanceTimersByTimeAsync(15_000));
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(2));
    });

    it('leaves the 15 s poll to the inbox’s changes poll while that one is mounted', async () => {
      renderHook(() => useConversationCounts(), { wrapper: appWrapper });
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(1));
      const inbox = renderHook(() => usePauseCountsPoll());
      await act(() => vi.advanceTimersByTimeAsync(45_000));
      expect(getConversationCounts).toHaveBeenCalledTimes(1);

      // Off the inbox page, the counts poll again.
      inbox.unmount();
      await act(() => vi.advanceTimersByTimeAsync(15_000));
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(2));
    });

    it('reads them again when the tab comes back after a poll it missed', async () => {
      renderHook(() => useConversationCounts(), { wrapper: appWrapper });
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(1));
      act(() => focusManager.setFocused(false));
      // Hidden: the poll waits.
      await act(() => vi.advanceTimersByTimeAsync(20_000));
      expect(getConversationCounts).toHaveBeenCalledTimes(1);
      act(() => focusManager.setFocused(true));
      await waitFor(() => expect(getConversationCounts).toHaveBeenCalledTimes(2));
    });
  });
});
