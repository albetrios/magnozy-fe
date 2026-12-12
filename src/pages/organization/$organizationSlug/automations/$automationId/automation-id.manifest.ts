import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * One automation — layout island (`/organization/$organizationSlug/automations/$automationId`).
 * No page of its own: the index redirects to `edit` (routeTree), the builder sheet.
 */
export const manifest = {
  segment: '$automationId',
  path: '/organization/$organizationSlug/automations/$automationId',
  title: 'Automation',
  testId: 'automation-outlet',
  permission: 'automation:read',
  kind: 'layout',
  children: ['edit'],
} as const satisfies PageManifest;
