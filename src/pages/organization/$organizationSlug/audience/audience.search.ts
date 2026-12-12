import { z } from 'zod';

/*
 * Owned here, not by `shared/audience-filters.ts`: routeTree's `validateSearch` puts this
 * module on the first paint, and importing the list from there brought that whole module
 * into the entry chunk with it.
 */
/** The list's sort choices (meepzo-be `CONTACT_SORT_FIELDS`). */
export const AUDIENCE_SORTS = ['recent', 'newest', 'username'] as const;

/** One sort. */
export type AudienceSort = (typeof AUDIENCE_SORTS)[number];

/**
 * URL search for `/audience` and `/audience/$contactId` (KICKOFF §5:
 * `q, tag, sort, page`). `page` is the keyset cursor the list starts at — a
 * shared link reopens the same slice; the table then loads more in place
 * (audience.md: no pagination). A bad value falls back to its default.
 */
export const audienceSearchSchema = z.object({
  q: z.string().max(200).catch('').default(''),
  tag: z.string().max(50).catch('').default(''),
  sort: z.enum(AUDIENCE_SORTS).catch('recent').default('recent'),
  page: z.string().max(200).catch('').default(''),
});

/** The parsed audience search. */
export type AudienceSearch = z.infer<typeof audienceSearchSchema>;

/** `validateSearch` for the audience routes (registered in routeTree). */
export function validateAudienceSearch(raw: Record<string, unknown>): AudienceSearch {
  return audienceSearchSchema.parse(raw);
}

/** The query string for a search — defaults left out so the URL stays clean. */
export function audienceSearchString(search: AudienceSearch): string {
  const query = new URLSearchParams();
  if (search.q) query.set('q', search.q);
  if (search.tag) query.set('tag', search.tag);
  if (search.sort !== 'recent') query.set('sort', search.sort);
  if (search.page) query.set('page', search.page);
  const text = query.toString();
  return text ? `?${text}` : '';
}
