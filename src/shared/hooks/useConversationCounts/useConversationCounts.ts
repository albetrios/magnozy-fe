import {
  conversationCountsQueryKey,
  getConversationCounts,
  INBOX_CHANGES_POLL_MS,
} from '@/shared/api/conversation-counts-api.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

/**
 * The workspace's inbox badge counts — the inbox filter chips and the shell's Inbox badge read
 * one cache entry, kept live (#62): read again on the inbox's 15 s poll while the tab is visible
 * and when the tab comes back into focus, not only when an inbox write moves them.
 * `enabled: false` (e.g. without `contact:read`) never asks.
 */
export function useConversationCounts({ enabled = true }: { enabled?: boolean } = {}) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: conversationCountsQueryKey(organizationId),
    queryFn: getConversationCounts,
    enabled: enabled && organizationId !== null,
    refetchInterval: INBOX_CHANGES_POLL_MS,
    // Freshness tracks the poll (the global five minutes is too long for a badge), so a
    // tab that comes back after a poll it missed reads them again.
    staleTime: INBOX_CHANGES_POLL_MS,
    refetchOnWindowFocus: true,
    // A count that fails leaves the badges blank; the list says what failed.
    notifyOnError: false,
  });
}
