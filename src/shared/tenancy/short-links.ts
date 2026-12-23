import { redirect } from '@tanstack/react-router';

import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';

import {
  resolveRootTarget,
  resolveRootTargetWithInvitations,
  type RootTarget,
} from './organization-resolver.ts';
import { ensureSessionContext } from './session-context.ts';

/**
 * What a short link opens inside a team: one of its pages (the path after
 * `/organization/<slug>`), or Settings on one panel (the hash, without `#`).
 */
export type ShortLinkTarget =
  { kind: 'page'; path: string } | { kind: 'settings'; hash: string };

/**
 * The short links that stand for one page or one Settings panel, whole: anything
 * after them is no short link (`/health/x`, Meta's `/instagram/data-deletion`).
 */
const WHOLE_LINKS: ReadonlyMap<string, ShortLinkTarget> = new Map([
  ['health', { kind: 'page', path: '/automations' }],
  [
    'instagram',
    { kind: 'settings', hash: settingsHash('organization', 'connected-accounts') },
  ],
  ['billing', { kind: 'settings', hash: settingsHash('organization', 'billing') }],
  [
    'settings/members',
    { kind: 'settings', hash: settingsHash('organization', 'members') },
  ],
]);

/** The short links that name a room of the team: what follows (`/inbox/<id>`) is kept. */
const ROOM_LINKS: ReadonlyMap<string, string> = new Map([
  ['automations', 'automations'],
  ['inbox', 'inbox'],
  ['broadcasts', 'broadcasts'],
  ['audience', 'audience'],
  ['contacts', 'audience'],
]);

/**
 * Pure: what a short link opens — the paths magnozy-be put in emails and bell notices
 * before its links named the team (bug 30) — or `null` for any other path. The one
 * table behind the emailed links ({@link resolveShortLink}) and the bell.
 */
export function shortLinkTarget(pathname: string): ShortLinkTarget | null {
  const segments = pathname.split('/').filter(Boolean);
  const whole = WHOLE_LINKS.get(segments.join('/'));
  if (whole) return whole;
  const [first = '', ...rest] = segments;
  const room = ROOM_LINKS.get(first);
  return room ? { kind: 'page', path: ['', room, ...rest].join('/') } : null;
}

/** Pure: the path of a page inside a team. */
export function teamPagePath(organizationSlug: string, path: string): string {
  return `/organization/${encodeURIComponent(organizationSlug)}${path}`;
}

/** Where a short link lands: a page in the team, or where `/` sends someone without one. */
type ShortLinkLanding =
  RootTarget | { to: string; search: Record<string, unknown>; hash: string | undefined };

/**
 * Where a short link lands for the signed-in person: its page in their current
 * workspace, the search and hash kept (a Settings link opens its panel over Automations,
 * as magnozy-be's full links do).
 *
 * @remarks
 * The workspace is the one `/` opens. Someone `/` sends elsewhere — onboarding, or the
 * picker with no team open — goes there too. One difference: a pending invitation holds
 * up `/`, never an organization's own page, so it does not hold up a short link to one.
 */
export async function resolveShortLink(
  target: ShortLinkTarget,
  location: { search: Record<string, unknown>; hash: string },
): Promise<ShortLinkLanding> {
  const context = await ensureSessionContext();
  const home = resolveRootTarget(context);
  if (home.to !== '/organization/$organizationSlug') {
    return resolveRootTargetWithInvitations(context);
  }
  const isPage = target.kind === 'page';
  return {
    to: teamPagePath(home.params.organizationSlug, isPage ? target.path : '/automations'),
    search: location.search,
    hash: (isPage ? location.hash : target.hash) || undefined,
  };
}

/**
 * Follows a short link from a path no route has: signs the person in when they are not (`signIn`
 * comes back to this very link), then redirects to where it lands. Any other path is left alone.
 */
export async function followShortLink(
  location: {
    pathname: string;
    href: string;
    search: Record<string, unknown>;
    hash: string;
  },
  signIn: (href: string) => Promise<unknown>,
): Promise<void> {
  const target = shortLinkTarget(location.pathname);
  if (!target) return;
  await signIn(location.href);
  throw redirect({ ...(await resolveShortLink(target, location)), replace: true });
}
