import { defaultParseSearch } from '@tanstack/react-router';

import { isSafeRedirectPath } from '@/shared/auth/redirect-safety.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';

/**
 * What a bell notice opens: a page of this website (an in-app href — path,
 * search and hash), or Settings on one panel over the page already open (the
 * settings hash, without `#`).
 */
export type NotificationLinkTarget =
  { kind: 'page'; href: string } | { kind: 'settings'; hash: string };

/**
 * The bare paths magnozy-be stored on notices before its links named the team
 * (contract C1) that name a page: that page in the open team.
 */
const LEGACY_PAGES: Readonly<Record<string, string>> = {
  health: 'automations',
  contacts: 'audience',
};

/**
 * The stored bare paths that only ever meant a Settings panel: it opens over
 * the page already open, as the bell's footer and ⌘K open Settings.
 */
const LEGACY_SETTINGS: Readonly<Record<string, string>> = {
  instagram: settingsHash('organization', 'connected-accounts'),
  billing: settingsHash('organization', 'billing'),
};

/** A team's pages a stored bare path may name as they are (`/inbox/<id>`). */
const TEAM_PAGES: ReadonlySet<string> = new Set([
  'automations',
  'inbox',
  'broadcasts',
  'audience',
]);

/** A path inside a team: `/organization/<slug>` and anything under it. */
const TEAM_PATH = /^\/organization\/[^/]+(?:\/|$)/;

/**
 * What a link on this website opens: a stored bare path moves into the open
 * team (or opens its Settings panel), and any other path stays as it is.
 * `null` when a bare page path has no team to open in.
 */
function inAppTarget(
  url: URL,
  organizationSlug: string | null,
): NotificationLinkTarget | null {
  const segments = url.pathname.split('/').filter(Boolean);
  const [first = ''] = segments;
  const legacySettings = segments.length === 1 ? LEGACY_SETTINGS[first] : undefined;
  if (legacySettings) return { kind: 'settings', hash: legacySettings };
  const legacyPage = segments.length === 1 ? LEGACY_PAGES[first] : undefined;
  if (!(legacyPage || TEAM_PAGES.has(first))) {
    return { kind: 'page', href: `${url.pathname}${url.search}${url.hash}` };
  }
  if (!organizationSlug) return null;
  const team = `/organization/${encodeURIComponent(organizationSlug)}`;
  const path = legacyPage ? `/${legacyPage}` : url.pathname;
  return { kind: 'page', href: `${team}${path}${url.search}${url.hash}` };
}

/**
 * What a bell notice's link opens inside this website, or `null` when it opens
 * nothing here (D8).
 *
 * @remarks
 * - A link on this website's own origin opens as it is: magnozy-be's links name
 *   the team (`<FRONTEND_URL>/organization/<slug>/automations/<id>`), and a
 *   `#settings/…` hash opens Settings on that panel over the page.
 * - An `http(s)` link on another origin opens only when its path is inside a
 *   team (`/organization/<slug>/…`) — a deploy preview, a local website against
 *   the hosted API, `www` against the apex — and then only its path, search and
 *   hash, never the other origin.
 * - A bare path stored before those links opens that page of the open team
 *   (`/health`, `/contacts`, `/inbox/<id>`, `/automations/<id>`,
 *   `/broadcasts/<id>`), with no team open nothing; `/instagram` and `/billing`
 *   open their Settings panel over the page already open.
 * - Anything else on another origin, and every other scheme (`javascript:`,
 *   `data:`, `mailto:`), is never followed; a page href must pass
 *   {@link isSafeRedirectPath}.
 */
export function notificationLinkTarget({
  href,
  origin,
  organizationSlug,
}: {
  /** The notice's link (`action_url`), or `null` for a notice without one. */
  href: string | null;
  /** This website's origin (`window.location.origin`). */
  origin: string;
  /** The open team's slug, from the URL; `null` outside a team. */
  organizationSlug: string | null;
}): NotificationLinkTarget | null {
  if (!href) return null;
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) {
    const isWeb = url.protocol === 'https:' || url.protocol === 'http:';
    if (!(isWeb && TEAM_PATH.test(url.pathname))) return null;
  }
  const target = inAppTarget(url, organizationSlug);
  if (target?.kind === 'page' && !isSafeRedirectPath(target.href)) return null;
  return target;
}

/**
 * A page href as a router `<Link>`'s location: the path, the search parsed the
 * way the router parses it, and the hash without `#`.
 */
export function pageLinkLocation(href: string): {
  to: string;
  search: Record<string, unknown>;
  hash: string | undefined;
} {
  const url = new URL(href, 'https://in-app.invalid');
  return {
    to: url.pathname,
    search: defaultParseSearch(url.search),
    hash: url.hash ? url.hash.slice(1) : undefined,
  };
}
