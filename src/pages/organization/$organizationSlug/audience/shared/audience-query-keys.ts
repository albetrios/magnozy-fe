/**
 * TanStack Query keys for the audience family (the table and the contact
 * drawer). Each carries the organization id and, below the accounts, the
 * channel account id, so neither a workspace nor an account switch answers
 * from the last one's cache.
 */
export const audienceQueryKeys = {
  all: (organizationId: string | null) => ['audience', organizationId] as const,
  accounts: (organizationId: string | null) =>
    [...audienceQueryKeys.all(organizationId), 'channel-accounts'] as const,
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
  tags: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.account(organizationId, accountId), 'tags'] as const,
  properties: (organizationId: string | null, accountId: string | null) =>
    [...audienceQueryKeys.account(organizationId, accountId), 'properties'] as const,
  contacts: (organizationId: string | null) =>
    [...audienceQueryKeys.all(organizationId), 'contact'] as const,
  contact: (organizationId: string | null, contactId: string) =>
    [...audienceQueryKeys.contacts(organizationId), contactId] as const,
};
