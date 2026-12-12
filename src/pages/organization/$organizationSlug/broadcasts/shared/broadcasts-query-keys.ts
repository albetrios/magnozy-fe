/**
 * TanStack Query keys for the broadcasts family (the list, the editor and the
 * report). Each carries the organization id and, below the accounts, the
 * channel account id, so a workspace or account switch never answers from
 * the last one's cache.
 */
export const broadcastsQueryKeys = {
  all: (organizationId: string | null) => ['broadcasts', organizationId] as const,
  accounts: (organizationId: string | null) =>
    [...broadcastsQueryKeys.all(organizationId), 'channel-accounts'] as const,
  account: (organizationId: string | null, accountId: string | null) =>
    [...broadcastsQueryKeys.all(organizationId), 'account', accountId] as const,
  lists: (organizationId: string | null, accountId: string | null) =>
    [...broadcastsQueryKeys.account(organizationId, accountId), 'list'] as const,
  list: (
    organizationId: string | null,
    accountId: string | null,
    query: Record<string, string>,
  ) => [...broadcastsQueryKeys.lists(organizationId, accountId), query] as const,
  segments: (organizationId: string | null, accountId: string | null) =>
    [...broadcastsQueryKeys.account(organizationId, accountId), 'segments'] as const,
  tags: (organizationId: string | null, accountId: string | null) =>
    [...broadcastsQueryKeys.account(organizationId, accountId), 'tags'] as const,
  one: (organizationId: string | null, broadcastId: string) =>
    [...broadcastsQueryKeys.all(organizationId), 'one', broadcastId] as const,
  recipients: (organizationId: string | null, broadcastId: string) =>
    [...broadcastsQueryKeys.one(organizationId, broadcastId), 'recipients'] as const,
};
