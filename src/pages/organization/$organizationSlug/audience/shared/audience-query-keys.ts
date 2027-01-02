/**
 * TanStack Query keys for the audience family (the table and the contact
 * drawer). Each carries the organization id and, below the accounts, the
 * channel account id, so neither a workspace nor an account switch answers
 * from the last one's cache.
 */
export const audienceQueryKeys = {
  all: (organizationId: string | null) => ['audience', organizationId] as const,
  account: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.all(organizationId), 'account', accountId] as const,
  lists: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.account(organizationId, accountId), 'list'] as const,
  list: (
    organizationId: string | null,
    accountId: string | null,
    query: Record<string, string>,
    page: string,
  ) => [...audienceQueryKeys.lists(organizationId, accountId), query, page] as const,
  /**
   * The Segments menu's counts — one list estimate per rule set. Under the lists,
   * so a contact write refreshes them too.
   */
  counts: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.lists(organizationId, accountId), 'count'] as const,
  count: (
    organizationId: string | null,
    accountId: string | null,
    query: Record<string, string>,
  ) => [...audienceQueryKeys.counts(organizationId, accountId), query] as const,
  tags: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.account(organizationId, accountId), 'tags'] as const,
  media: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.account(organizationId, accountId), 'media'] as const,
  properties: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.account(organizationId, accountId), 'properties'] as const,
  contacts: (organizationId: string | null) =>
    [...audienceQueryKeys.all(organizationId), 'contact'] as const,
  contact: (organizationId: string | null, contactId: string) =>
    [...audienceQueryKeys.contacts(organizationId), contactId] as const,
};
