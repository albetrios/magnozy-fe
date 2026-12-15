import type { ConnectStage } from './connect-stage.ts';

/**
 * Where Meta's return lands (D7). Meta redirects to `<FRONTEND_URL>/callback/meta` (magnozy-be
 * derives it, B1), which knows no workspace; before leaving, the sheet stashes the workspace
 * and where the return belongs. The callback page (lead patch) reads it back with the same key and moves to
 * `returnTo` with Meta's `code` / `state` / `error` appended — the connect sheet's grant stage,
 * or, for a reconnect started in Settings, `#settings/organization/connected-accounts`, or
 * onboarding's inline connect (`/onboarding?stage=grant`, L18).
 */
const CONNECT_RETURN_KEY = 'magnozy-channel-connect-return';

/**
 * What is stashed before leaving for Meta's login, so its answer comes back to the right
 * workspace and in-app path.
 */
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

/** Meta's answer on `/callback/meta` — the params the stashed `returnTo` carries forward. */
const META_ANSWER_PARAMS = [
  'code',
  'state',
  'error',
  'error_reason',
  'error_description',
] as const;

/** Narrows a stored value to a {@link ConnectReturn} whose `returnTo` stays in this app. */
function isConnectReturn(value: unknown): value is ConnectReturn {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.organizationSlug === 'string' &&
    typeof candidate.returnTo === 'string' &&
    candidate.returnTo.startsWith('/') &&
    !candidate.returnTo.startsWith('//') &&
    (candidate.kind === 'connect' || candidate.kind === 'reconnect')
  );
}

/**
 * Pure: where Meta's answer goes — the stashed `returnTo` with Meta's params appended to its
 * search (before any `#hash`, so a Settings reconnect keeps its hash), or `/` when nothing usable
 * was stashed (another tab, storage refused, a direct visit).
 */
export function connectReturnTarget(
  stashed: string | null,
  callbackSearch: string,
): string {
  let parsed: unknown;
  try {
    parsed = stashed ? JSON.parse(stashed) : null;
  } catch {
    return '/';
  }
  if (!isConnectReturn(parsed)) return '/';
  const answer = new URLSearchParams(callbackSearch);
  const hashAt = parsed.returnTo.indexOf('#');
  const base = hashAt === -1 ? parsed.returnTo : parsed.returnTo.slice(0, hashAt);
  const hash = hashAt === -1 ? '' : parsed.returnTo.slice(hashAt);
  const queryAt = base.indexOf('?');
  const path = queryAt === -1 ? base : base.slice(0, queryAt);
  const params = new URLSearchParams(queryAt === -1 ? '' : base.slice(queryAt + 1));
  for (const key of META_ANSWER_PARAMS) {
    const value = answer.get(key);
    if (value !== null) params.set(key, value);
  }
  const query = params.toString();
  const search = query ? '?' + query : '';
  return path + search + hash;
}

/**
 * Meta said yes in a browser that never started a connect: nothing stashed for this tab, and
 * the answer carries a `code` (a cancel or error still goes home). The callback shows the
 * "Instagram said yes" card instead of moving on (connect-instagram.md:96).
 */
export function isOtherBrowserGrant(callbackSearch: string): boolean {
  try {
    if (window.sessionStorage.getItem(CONNECT_RETURN_KEY) !== null) return false;
  } catch {
    // Storage refused: there is no stash to read either way.
  }
  return new URLSearchParams(callbackSearch).has('code');
}

/** Reads and clears this tab's stashed return; the target Meta's answer is forwarded to. */
export function takeConnectReturn(callbackSearch: string): string {
  try {
    const stashed = window.sessionStorage.getItem(CONNECT_RETURN_KEY);
    window.sessionStorage.removeItem(CONNECT_RETURN_KEY);
    return connectReturnTarget(stashed, callbackSearch);
  } catch {
    return '/';
  }
}
