import { z } from 'zod';

import { RECIPIENT_FILTERS } from './shared/broadcast-recipients.ts';
import { BROADCAST_FILTERS } from './shared/broadcast-status.ts';

/**
 * URL search for `/broadcasts` and its sheets (KICKOFF §5: `status` and the
 * search `q`; the report's `recipientFilter`). The editor and the report keep it, so closing one returns to
 * the same list. A bad value falls back to its default.
 */
export const broadcastsSearchSchema = z.object({
  status: z.enum(BROADCAST_FILTERS).catch('all').default('all'),
  q: z.string().max(200).catch('').default(''),
  recipientFilter: z.enum(RECIPIENT_FILTERS).catch('all').default('all'),
});

/** The parsed broadcasts search. */
export type BroadcastsSearch = z.infer<typeof broadcastsSearchSchema>;

/** `validateSearch` for the broadcasts routes (registered in routeTree). */
export function validateBroadcastsSearch(raw: Record<string, unknown>): BroadcastsSearch {
  return broadcastsSearchSchema.parse(raw);
}

/**
 * The query string for a search — defaults left out so the URL stays clean. A
 * missing or `undefined` field counts as its default, never as the text "undefined".
 */
export function broadcastsSearchString(search: Partial<BroadcastsSearch>): string {
  const query = new URLSearchParams();
  if (search.status && search.status !== 'all') query.set('status', search.status);
  if (search.q) query.set('q', search.q);
  if (search.recipientFilter && search.recipientFilter !== 'all')
    query.set('recipientFilter', search.recipientFilter);
  const text = query.toString();
  return text ? `?${text}` : '';
}
