import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { myOrganizationsQueryKey } from '@/shared/tenancy/my-organization-summaries.ts';

import { fetchWorkspaceCards } from '../../workspaces.api.ts';

/**
 * Under the shared organization list's key, so the switch, create and leave
 * flows that call `invalidateMyOrganizationSummaries()` refresh these cards
 * too (prefix match).
 */
export const workspaceCardsQueryKey = [...myOrganizationsQueryKey, 'cards'] as const;

/** The caller's workspaces as cards. No toast: the list shows its own error card. */
export function useWorkspaceCards() {
  return useAppQuery({
    queryKey: workspaceCardsQueryKey,
    queryFn: fetchWorkspaceCards,
    notifyOnError: false,
  });
}
