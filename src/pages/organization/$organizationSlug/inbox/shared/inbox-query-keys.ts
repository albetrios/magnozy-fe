import { conversationCountsQueryKey } from '@/shared/api/conversation-counts-api.ts';

import type { InboxFilter } from '../inbox.search.ts';

/**
 * TanStack Query keys for the team inbox. Each carries the organization id, so
 * a workspace switch never answers from the last workspace's cache; `all`
 * invalidates the whole inbox.
 */
export const inboxQueryKeys = {
  all: (organizationId: string | null) => ['inbox', organizationId] as const,
  lists: (organizationId: string | null) =>
    [...inboxQueryKeys.all(organizationId), 'list'] as const,
  list: (organizationId: string | null, filter: InboxFilter, q: string) =>
    [...inboxQueryKeys.lists(organizationId), filter, q] as const,
  /** The badge counts — the shared key, so the shell's Inbox badge refreshes with the inbox. */
  counts: conversationCountsQueryKey,
  /** What the changes poll last answered, its cursor for the next one included. */
  changes: (organizationId: string | null) =>
    [...inboxQueryKeys.all(organizationId), 'changes'] as const,
  /** Every chat's message log. */
  messageLogs: (organizationId: string | null) =>
    [...inboxQueryKeys.all(organizationId), 'messages'] as const,
  conversations: (organizationId: string | null) =>
    [...inboxQueryKeys.all(organizationId), 'conversation'] as const,
  conversation: (organizationId: string | null, id: string) =>
    [...inboxQueryKeys.conversations(organizationId), id] as const,
  messages: (organizationId: string | null, id: string) =>
    [...inboxQueryKeys.all(organizationId), 'messages', id] as const,
  /** The mutation key of a chat's replies and files on their way. */
  replies: (organizationId: string | null, id: string) =>
    [...inboxQueryKeys.all(organizationId), 'replies', id] as const,
  /** The mutation key of a chat's failed replies being sent again. */
  retries: (organizationId: string | null, id: string) =>
    [...inboxQueryKeys.all(organizationId), 'retries', id] as const,
};
