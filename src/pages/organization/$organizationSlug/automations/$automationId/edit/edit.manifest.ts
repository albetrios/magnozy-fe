import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Automation builder — leaf island
 * (`/organization/$organizationSlug/automations/$automationId/edit`), a bottom sheet over the
 * list (routeTree `dialog: true`). Viewers open it read-only (D8).
 */
export const manifest = {
  segment: 'edit',
  path: '/organization/$organizationSlug/automations/$automationId/edit',
  title: 'Edit automation',
  testId: 'builder-sheet',
  permission: 'automation:read',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
