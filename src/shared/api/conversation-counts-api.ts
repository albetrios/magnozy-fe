import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

/**
 * The team inbox's badge counts (`GET /app/social/instagram/conversations/counts`, magnozy-be
 * instagram-conversation.routes.ts): unread, mine, unassigned and waiting_on_us, for the whole
 * workspace. Read by the inbox's filter chips and the shell's Inbox nav badge.
 */
const conversationCountsSchema = z.object({
  unread: z.number(),
  mine: z.number(),
  unassigned: z.number(),
  waiting_on_us: z.number(),
});

/**
 * How often the inbox asks magnozy-be what changed, and the badge counts are read again (ms),
 * while the tab is visible — one poll for the inbox and its counts (#62).
 */
export const INBOX_CHANGES_POLL_MS = 15_000;

/** The badge counts. */
export type ConversationCounts = z.infer<typeof conversationCountsSchema>;

/**
 * The counts' cache key — inside the inbox family's `['inbox', organizationId]` prefix, so every
 * inbox write and the changes poll (which invalidate that family) refresh the shell's badge too.
 */
export function conversationCountsQueryKey(organizationId: string | null) {
  return ['inbox', organizationId, 'counts'] as const;
}

/** The workspace's inbox badge counts. */
export async function getConversationCounts(): Promise<ConversationCounts> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/social/instagram/conversations/counts`,
  );
  return conversationCountsSchema.parse(res.data);
}
