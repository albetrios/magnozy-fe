import { useEffect, useSyncExternalStore } from 'react';

import {
  conversationCountsQueryKey,
  getConversationCounts,
  INBOX_CHANGES_POLL_MS,
} from '@/shared/api/conversation-counts-api.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

/** How many inbox changes polls are mounted, and who re-renders when that changes. */
let changesPolls = 0;
const changesPollListeners = new Set<() => void>();

function subscribeToChangesPolls(listener: () => void) {
  changesPollListeners.add(listener);
  return () => {
    changesPollListeners.delete(listener);
  };
}

function countChangesPolls(next: number) {
  changesPolls = next;
  for (const listener of changesPollListeners) listener();
}

const isChangesPollMounted = () => changesPolls > 0;

/**
 * `usePauseCountsPoll()`: for the inbox's changes poll. While the caller is mounted the counts'
 * own 15 s poll stops — the changes poll asks on the same beat and reads the counts again when
 * something moved, and the inbox list reads them again when it first shows and whenever its
 * rows move (D8), so a second poll would double a quiet inbox tab's requests (#62). The read
 * on focus stays.
 */
export function usePauseCountsPoll() {
  useEffect(() => {
    countChangesPolls(changesPolls + 1);
    return () => countChangesPolls(changesPolls - 1);
  }, []);
}

/**
 * The workspace's inbox badge counts — the inbox filter chips and the shell's Inbox badge read
 * one cache entry, kept live (#62): read again every 15 s while the tab is visible (on the inbox
 * page its changes poll and its list do it instead, {@link usePauseCountsPoll}) and when the tab
 * comes back into focus, not only when an inbox write moves them. `enabled: false` (e.g. without
 * `contact:read`) never asks.
 */
export function useConversationCounts({ enabled = true }: { enabled?: boolean } = {}) {
  const organizationId = useOrganizationId();
  const changesPollMounted = useSyncExternalStore(
    subscribeToChangesPolls,
    isChangesPollMounted,
  );
  return useAppQuery({
    queryKey: conversationCountsQueryKey(organizationId),
    queryFn: getConversationCounts,
    enabled: enabled && organizationId !== null,
    refetchInterval: changesPollMounted ? false : INBOX_CHANGES_POLL_MS,
    // Freshness tracks the poll (the global five minutes is too long for a badge), so a
    // tab that comes back after a poll it missed reads them again.
    staleTime: INBOX_CHANGES_POLL_MS,
    refetchOnWindowFocus: true,
    // A count that fails leaves the badges blank; the list says what failed.
    notifyOnError: false,
  });
}
