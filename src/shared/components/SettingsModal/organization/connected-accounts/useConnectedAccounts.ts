import { useQuery } from '@tanstack/react-query';

import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import * as api from './connected-accounts-api.ts';

const ROOT = ['settings', 'connected-accounts'] as const;

function businessesKey(organizationId: string | null) {
  return [...ROOT, organizationId, 'businesses'] as const;
}

function accountKey(organizationId: string | null, id: string) {
  return [...ROOT, organizationId, 'account', id] as const;
}

function useOrganizationId() {
  return useOrganizationStore((s) => s.organizationId);
}

/** The businesses and their accounts, read when the page opens. */
export function useBusinesses() {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: businessesKey(organizationId),
    queryFn: api.listBusinesses,
    notifyOnError: false,
    enabled: Boolean(organizationId),
  });
}

/**
 * The same list from the cache only — the nav's count and red dot never fetch
 * just to label an item (settings-nav-decorations.tsx).
 */
export function useCachedBusinesses() {
  const organizationId = useOrganizationId();
  return useQuery({
    queryKey: businessesKey(organizationId),
    queryFn: api.listBusinesses,
    enabled: false,
  }).data;
}

export function useAccountDetail(id: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: accountKey(organizationId, id),
    queryFn: () => api.getAccount(id),
    notifyOnError: false,
    enabled: Boolean(organizationId),
  });
}

export function useAdAccounts(connectionId: string | null, enabled: boolean) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...ROOT, organizationId, 'ad-accounts', connectionId],
    queryFn: () => api.listAdAccounts(connectionId ?? ''),
    notifyOnError: false,
    enabled: enabled && Boolean(organizationId && connectionId),
  });
}

/** Every account write refreshes the list and the detail pages. */
function useInvalidateAll() {
  const organizationId = useOrganizationId();
  return [[...ROOT, organizationId]];
}

export function usePauseAccount() {
  const invalidateKeys = useInvalidateAll();
  return useAppMutation({
    mutationFn: ({ id, pause }: { id: string; pause: boolean }) =>
      pause ? api.pauseAccount(id) : api.resumeAccount(id),
    invalidateKeys,
  });
}

export function useDisconnectAccount() {
  const invalidateKeys = useInvalidateAll();
  return useAppMutation({ mutationFn: api.disconnectAccount, invalidateKeys });
}

export function useDisconnectBusiness() {
  const invalidateKeys = useInvalidateAll();
  return useAppMutation({ mutationFn: api.disconnectBusiness, invalidateKeys });
}

export function useStartReconnect() {
  return useAppMutation({ mutationFn: api.startReconnect });
}

export function useSaveMarkSeen() {
  const invalidateKeys = useInvalidateAll();
  return useAppMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      api.saveMarkSeen(id, enabled),
    invalidateKeys,
  });
}
