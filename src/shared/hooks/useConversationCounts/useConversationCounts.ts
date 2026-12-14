import {
  conversationCountsQueryKey,
  getConversationCounts,
} from '@/shared/api/conversation-counts-api.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

/**
 * The workspace's inbox badge counts — the inbox filter chips and the shell's Inbox badge read
 * one cache entry. `enabled: false` (e.g. without `contact:read`) never asks.
 */
export function useConversationCounts({ enabled = true }: { enabled?: boolean } = {}) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: conversationCountsQueryKey(organizationId),
    queryFn: getConversationCounts,
    enabled: enabled && organizationId !== null,
    // A count that fails leaves the badges blank; the list says what failed.
    notifyOnError: false,
  });
}
