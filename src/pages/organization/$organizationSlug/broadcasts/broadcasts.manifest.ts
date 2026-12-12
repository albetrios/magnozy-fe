import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Broadcasts — layout island (`/organization/$organizationSlug/broadcasts`).
 * The active Instagram account's broadcasts as cards by status. Every role
 * reads them (meepzo-be: `automation:read`); creating, editing, cancelling
 * and deleting need `automation:update` (viewers get the read-only banner).
 */
export const manifest = {
  segment: 'broadcasts',
  path: '/organization/$organizationSlug/broadcasts',
  title: 'Broadcasts',
  testId: 'broadcasts-page',
  permission: 'automation:read',
  nav: { id: 'broadcasts', section: 'broadcasts' },
  kind: 'layout',
  children: ['create', '$broadcastId'],
} as const satisfies PageManifest;
