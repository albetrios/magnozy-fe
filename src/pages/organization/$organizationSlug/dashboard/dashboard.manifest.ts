import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Dashboard — leaf island (`/organization/$organizationSlug/dashboard`).
 * The organization's home: the org index and an unknown in-org path land here.
 */
export const manifest = {
  segment: 'dashboard',
  path: '/organization/$organizationSlug/dashboard',
  title: 'Dashboard',
  testId: 'dashboard-page',
  permission: null,
  nav: { id: 'dashboard', section: 'dashboard' },
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
