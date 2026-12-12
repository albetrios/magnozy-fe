import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Workspaces — list island (`/workspaces`, D10 — formerly `/organization`, which
 * now redirects here). Lists the signed-in user's workspaces; selecting one enters
 * its home, `/organization/$organizationSlug`. The `/` resolver redirects here when
 * no last-used organization is known, or the active workspace is personal.
 */
export const manifest = {
  segment: 'workspaces',
  path: '/workspaces',
  title: 'Choose organization',
  testId: 'organization-page',
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
