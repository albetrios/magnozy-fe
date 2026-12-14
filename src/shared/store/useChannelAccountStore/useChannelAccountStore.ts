import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { PRODUCT_NAMESPACE } from '@/lib/product-identity.ts';

/** Where this device remembers the current Instagram account per workspace. */
export const CHANNEL_ACCOUNT_STORAGE_KEY = `${PRODUCT_NAMESPACE}-channel-account`;

interface ChannelAccountState {
  /**
   * The current connected (Instagram) account per workspace: organization id →
   * account id. IDs only — the accounts themselves are server state (TanStack
   * Query). A workspace switch restores that workspace's last account (the
   * prototype's `switchWs`, H:6619).
   */
  accountIdByOrganization: Record<string, string>;
  /** The member picked an account in the identity menu. */
  selectAccount: (organizationId: string, accountId: string) => void;
  /**
   * Seed a workspace's account from the server's `lastUsedAccountId` — only
   * when this device has none for it, so a local pick is never overwritten.
   */
  seedAccount: (organizationId: string, accountId: string | null | undefined) => void;
  /** Forget a workspace's account (the account was disconnected or is gone). */
  clearAccount: (organizationId: string) => void;
}

function isIdMap(value: unknown): value is Record<string, string> {
  return (
    !!value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.values(value).every((id) => typeof id === 'string' && id.length > 0)
  );
}

/**
 * The current Instagram account (D26): a device-persisted choice, per workspace,
 * that inbox, audience, broadcasts and the identity menu scope by. Seeded from
 * `Membership.lastUsedAccountId`; a pick in the identity menu wins after that.
 */
export const useChannelAccountStore = create<ChannelAccountState>()(
  persist(
    (set, get) => ({
      accountIdByOrganization: {},
      selectAccount: (organizationId, accountId) =>
        set({
          accountIdByOrganization: {
            ...get().accountIdByOrganization,
            [organizationId]: accountId,
          },
        }),
      seedAccount: (organizationId, accountId) => {
        if (!accountId || get().accountIdByOrganization[organizationId]) return;
        get().selectAccount(organizationId, accountId);
      },
      clearAccount: (organizationId) => {
        const rest = { ...get().accountIdByOrganization };
        delete rest[organizationId];
        set({ accountIdByOrganization: rest });
      },
    }),
    {
      name: CHANNEL_ACCOUNT_STORAGE_KEY,
      version: 1,
      partialize: (state) => ({ accountIdByOrganization: state.accountIdByOrganization }),
      // A hand-edited or corrupt save falls back to "no account picked".
      merge: (persisted, current) => {
        const map =
          persisted && typeof persisted === 'object'
            ? (persisted as { accountIdByOrganization?: unknown }).accountIdByOrganization
            : undefined;
        return { ...current, accountIdByOrganization: isIdMap(map) ? map : {} };
      },
    },
  ),
);

/** The current account id for a workspace, or `null` while none is picked. */
export function useCurrentChannelAccountId(organizationId: string | null | undefined) {
  return useChannelAccountStore((state) =>
    organizationId ? (state.accountIdByOrganization[organizationId] ?? null) : null,
  );
}
