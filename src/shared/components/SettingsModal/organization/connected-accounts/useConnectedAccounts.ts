import { useQuery } from '@tanstack/react-query';

import { channelAccountQueryKeys } from '@/shared/api/channel-accounts-query-keys.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { myOrganizationsQueryKey } from '@/shared/tenancy/my-organization-summaries.ts';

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

/**
 * One account's automation counts for its detail page — inside the `['automations']`
 * family, so every automation write refreshes it. A failure just leaves the numbers out.
 */
export function useAccountAutomationCounts(accountId: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: ['automations', 'account-counts', organizationId, accountId] as const,
    queryFn: () => api.getAccountAutomationCounts(accountId),
    notifyOnError: false,
    enabled: Boolean(organizationId),
  });
}

/**
 * TanStack Query hook for one connected account's detail; waits for the active workspace.
 */
export function useAccountDetail(id: string) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: accountKey(organizationId, id),
    queryFn: () => api.getAccount(id),
    notifyOnError: false,
    enabled: Boolean(organizationId),
  });
}

/**
 * TanStack Query hook for the ad accounts one connection reaches; runs only while
 * `enabled` with a connection.
 */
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

/**
 * Every connected-accounts query plus the shell's account list
 * (`channelAccountQueryKeys.list`), which the top bar, the account menu and
 * New automation read: a change to an account's state must reach both.
 */
function useInvalidateAllWithShellList() {
  const organizationId = useOrganizationId();
  return [[...ROOT, organizationId], channelAccountQueryKeys.list(organizationId)];
}

/**
 * Mutation that pauses or resumes a channel account, then refreshes every
 * connected-accounts query and the shell's account list — the broadcasts page
 * and its send confirm read the pause from that list (D9) — and the workspaces
 * page, whose live count leaves a paused account out (AU-S1).
 */
export function usePauseAccount() {
  const invalidateKeys = [...useInvalidateAllWithShellList(), myOrganizationsQueryKey];
  return useAppMutation({
    mutationFn: ({ id, pause }: { id: string; pause: boolean }) =>
      pause ? api.pauseAccount(id) : api.resumeAccount(id),
    invalidateKeys,
  });
}

/**
 * What a disconnect refreshes: the accounts everywhere, and the `['broadcasts', organizationId]`
 * family (broadcasts-query-keys.ts), whose unfinished broadcasts it cancels.
 */
function useInvalidateAllAfterDisconnect() {
  const organizationId = useOrganizationId();
  return [...useInvalidateAllWithShellList(), ['broadcasts', organizationId]];
}

/**
 * Mutation that disconnects one channel account, then refreshes every connected-accounts
 * query, the shell's account list, so the top bar and the account menu drop it at once
 * (bug 9), and the broadcasts it cancelled.
 */
export function useDisconnectAccount() {
  const invalidateKeys = useInvalidateAllAfterDisconnect();
  return useAppMutation({ mutationFn: api.disconnectAccount, invalidateKeys });
}

/**
 * Mutation that disconnects a Meta business connection, then refreshes every
 * connected-accounts query, the shell's account list (bug 9) and the broadcasts it cancelled.
 */
export function useDisconnectBusiness() {
  const invalidateKeys = useInvalidateAllAfterDisconnect();
  return useAppMutation({ mutationFn: api.disconnectBusiness, invalidateKeys });
}

/** Mutation that starts a reconnect and leaves for Meta's login page. */
export function useStartReconnect() {
  return useAppMutation({ mutationFn: api.startReconnect });
}

/**
 * Mutation that saves an account's reply switches (mark seen, hand-over, quiet hours),
 * then refreshes every connected-accounts query.
 */
export function useSaveReplySettings() {
  const invalidateKeys = useInvalidateAll();
  return useAppMutation({
    mutationFn: ({
      id,
      settings,
    }: {
      id: string;
      settings: Partial<api.ReplySettings>;
    }) => api.saveReplySettings(id, settings),
    invalidateKeys,
  });
}
