import { create } from 'zustand';

import { PRODUCT_NAMESPACE } from '@/lib/product-identity.ts';

/** Where this device keeps that the card is hidden, one entry per Instagram account. */
const hiddenKey = (accountId: string) =>
  `${PRODUCT_NAMESPACE}.gettingStarted.hidden.${accountId}`;

function readHidden(accountId: string): boolean {
  try {
    return globalThis.localStorage?.getItem(hiddenKey(accountId)) === '1';
  } catch {
    return false;
  }
}

function writeHidden(accountId: string, hidden: boolean): void {
  try {
    if (hidden) globalThis.localStorage?.setItem(hiddenKey(accountId), '1');
    else globalThis.localStorage?.removeItem(hiddenKey(accountId));
  } catch {
    // Private mode: the choice lasts for this visit only.
  }
}

interface GettingStartedState {
  /** This visit's choices by account id; an account without one is read from the device. */
  hiddenByAccount: Record<string, boolean>;
  setHidden: (accountId: string, hidden: boolean) => void;
}

/**
 * The "Getting started" card's hidden choice, per Instagram account: the card on Automations hides
 * it, the You menu's "Show Getting started" brings it back (#31), and a switch to another account
 * reads that account's own (#33).
 */
export const useGettingStartedStore = create<GettingStartedState>()((set) => ({
  hiddenByAccount: {},
  setHidden: (accountId, hidden) => {
    writeHidden(accountId, hidden);
    set((state) => ({
      hiddenByAccount: { ...state.hiddenByAccount, [accountId]: hidden },
    }));
  },
}));

/** Whether the card is hidden for an account; `false` without one. */
export function useGettingStartedHidden(accountId: string | null): boolean {
  const chosen = useGettingStartedStore((state) =>
    accountId === null ? false : state.hiddenByAccount[accountId],
  );
  return chosen ?? (accountId !== null && readHidden(accountId));
}
