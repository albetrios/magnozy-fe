import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * New automation — leaf island (`/organization/$organizationSlug/automations/create`).
 * The start picker as a bottom sheet over the automations list (routeTree `dialog: true`).
 */
export const manifest = {
  segment: 'create',
  path: '/organization/$organizationSlug/automations/create',
  title: 'New automation',
  testId: 'new-automation-sheet',
  permission: 'automation:create',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
