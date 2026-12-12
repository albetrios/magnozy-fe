import { z } from 'zod';

/** The conversation filters (inbox.md › Forms 2): All, Unassigned, Mine, Unread. */
export const INBOX_FILTERS = ['all', 'unassigned', 'mine', 'unread'] as const;

/** One conversation filter. */
export type InboxFilter = (typeof INBOX_FILTERS)[number];

/**
 * URL search for `/inbox` and `/inbox/$conversationId` (KICKOFF §5: `filter, q`).
 * A bad value falls back to its default instead of failing the route.
 */
export const inboxSearchSchema = z.object({
  filter: z.enum(INBOX_FILTERS).catch('all').default('all'),
  q: z.string().max(64).catch('').default(''),
});

/** The parsed inbox search. */
export type InboxSearch = z.infer<typeof inboxSearchSchema>;

/** `validateSearch` for the inbox routes (registered in routeTree). */
export function validateInboxSearch(raw: Record<string, unknown>): InboxSearch {
  return inboxSearchSchema.parse(raw);
}

/** The query string for a search — defaults left out so the URL stays clean. */
export function inboxSearchString(search: InboxSearch): string {
  const query = new URLSearchParams();
  if (search.filter !== 'all') query.set('filter', search.filter);
  if (search.q) query.set('q', search.q);
  const text = query.toString();
  return text ? `?${text}` : '';
}
