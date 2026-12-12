import type { ConnectStage } from './connect-stage.ts';

/**
 * Where Meta's return lands (D7). Meta redirects to the one `META_REDIRECT_URI` (`/callback/meta`),
 * which knows no workspace; before leaving, the sheet stashes the workspace and where the
 * return belongs. The callback page (lead patch) reads it back with the same key and moves to
 * `returnTo` with Meta's `code` / `state` / `error` appended — the connect sheet's grant stage,
 * or, for a reconnect started in Settings, `#settings/organization/connected-accounts`, or
 * onboarding's inline connect (`/onboarding?stage=grant`, L18).
 */
export const CONNECT_RETURN_KEY = 'meepzo-channel-connect-return';

export interface ConnectReturn {
  organizationSlug: string;
  /** An in-app path (with search or hash) Meta's answer is appended to. */
  returnTo: string;
  /** `connect` from this sheet; `reconnect` from Settings › Connected accounts. */
  kind: 'connect' | 'reconnect';
}

/** Pure: the connect sheet's own return — its grant stage, keeping where it was opened over. */
export function connectReturnOf(
  organizationSlug: string,
  from: string | undefined,
): ConnectReturn {
  const params = new URLSearchParams({ stage: 'grant' });
  if (from) params.set('from', from);
  return {
    organizationSlug,
    returnTo: `/organization/${organizationSlug}/connect?${params.toString()}`,
    kind: 'connect',
  };
}

/** Pure: the connect sheet's address at a stage (Meta's `code` / `state` dropped once used). */
export function connectHref(
  slug: string,
  stage: ConnectStage,
  from: string | undefined,
): string {
  const params = new URLSearchParams({ stage });
  if (from) params.set('from', from);
  return `/organization/${slug}/connect?${params.toString()}`;
}

/** Stashes the return for this tab before leaving for Meta. */
export function stashConnectReturn(value: ConnectReturn): void {
  try {
    window.sessionStorage.setItem(CONNECT_RETURN_KEY, JSON.stringify(value));
  } catch {
    // Storage refused (private mode): the callback falls back to the workspace's home.
  }
}
