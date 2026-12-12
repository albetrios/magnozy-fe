/**
 * TanStack Query keys for the workspace's connected accounts. Keyed by organization id so a
 * workspace switch never answers from the last workspace's cache; `all` invalidates every
 * workspace's list (after a connect or a disconnect).
 */
export const channelAccountQueryKeys = {
  all: ['channel-accounts'] as const,
  list: (organizationId: string | null) =>
    [...channelAccountQueryKeys.all, organizationId] as const,
};
