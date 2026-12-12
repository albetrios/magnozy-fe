import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Connect Instagram — leaf island (`/organization/$organizationSlug/connect`). A URL-driven
 * bottom sheet (D7); Owners and Admins only (`channel-account:manage`, meepzo-be routes 1–3).
 */
export const manifest = {
  segment: 'connect',
  path: '/organization/$organizationSlug/connect',
  title: 'Connect Instagram',
  testId: 'connect-sheet',
  permission: 'channel-account:manage',
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
