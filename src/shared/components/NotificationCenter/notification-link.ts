import { isSafeRedirectPath } from '@/shared/auth/redirect-safety.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';

/**
 * The bare paths magnozy-be stored on notices before its links named the team
 * (contract C1): each one's page in the open team, and the Settings panel it
 * opens there, if any.
 */
const LEGACY_PAGES: Readonly<Record<string, { page: string; hash?: string }>> = {
  health: { page: 'automations' },
  instagram: {
    page: 'automations',
    hash: settingsHash('organization', 'connected-accounts'),
  },
  billing: { page: 'automations', hash: settingsHash('organization', 'billing') },
  contacts: { page: 'audience' },
};

/** A team's pages a stored bare path may name as they are (`/inbox/<id>`). */
const TEAM_PAGES: ReadonlySet<string> = new Set([
  'automations',
  'inbox',
  'broadcasts',
  'audience',
]);

/**
 * The path a link opens: a stored bare path moves into the open team, and
 * anything else on this website stays as it is. `null` when a bare path has no
 * team to open in.
 */
function inAppPath(url: URL, organizationSlug: string | null): string | null {
  const [first = ''] = url.pathname.split('/').filter(Boolean);
  const legacy = LEGACY_PAGES[first];
  const isTeamPage = TEAM_PAGES.has(first);
  if (!(legacy || isTeamPage)) return `${url.pathname}${url.search}${url.hash}`;
  if (!organizationSlug) return null;
  const team = `/organization/${encodeURIComponent(organizationSlug)}`;
  if (legacy) {
    const hash = legacy.hash ? `#${legacy.hash}` : url.hash;
    return `${team}/${legacy.page}${url.search}${hash}`;
  }
  return `${team}${url.pathname}${url.search}${url.hash}`;
}

/**
 * Where a bell notice's link opens inside this website — an in-app href (path,
 * search and hash) for the router — or `null` when the notice opens nothing
 * here (D8).
 *
 * @remarks
 * - A link on this website's own origin opens as it is: magnozy-be's links name
 *   the team (`<FRONTEND_URL>/organization/<slug>/automations/<id>`), and a
 *   `#settings/…` hash opens Settings on that panel over the page.
 * - A bare path stored before those links (`/health`, `/instagram`, `/billing`,
 *   `/contacts`, `/inbox/<id>`, `/automations/<id>`, `/broadcasts/<id>`) opens
 *   that page of the open team; with no team open it opens nothing.
 * - Any other origin or scheme (`https://elsewhere`, `//elsewhere`,
 *   `javascript:`) is never followed, and the result must pass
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
}): string | null {
  if (!href) return null;
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  const target = inAppPath(url, organizationSlug);
  return target !== null && isSafeRedirectPath(target) ? target : null;
}
