import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Paused — leaf island (`/organization/$organizationSlug/paused`, D10 — formerly
 * `suspended`, which now redirects here). Blocked state for suspended / lapsed
 * organizations; target of `requireActiveOrganization`.
 */
export const manifest = {
  segment: 'paused',
  path: '/organization/$organizationSlug/paused',
  title: 'Workspace paused',
  testId: 'suspended-page',
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
