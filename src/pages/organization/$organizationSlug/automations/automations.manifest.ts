import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Automations — leaf island (`/organization/$organizationSlug/automations`).
 * The organization's home (D69): the org index, the old `dashboard` URL and every
 * way into a workspace land here.
 */
export const manifest = {
  segment: 'automations',
  path: '/organization/$organizationSlug/automations',
  title: 'Automations',
  testId: 'automations-page',
  permission: null,
  // The section bar still names its one section `dashboard` (shared/app, owned by the
  // org shell); it is renamed `automations` there.
  nav: { id: 'automations', section: 'dashboard' },
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
