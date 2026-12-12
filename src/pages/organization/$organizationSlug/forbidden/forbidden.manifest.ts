import type { PageManifest } from '@/lib/routes/page-manifest.ts';

/**
 * Forbidden — leaf island (`/organization/$organizationSlug/forbidden`, D10 —
 * formerly `/unauthorized`, which now redirects here). The no-access mood: a
 * member reached a surface their role does not open.
 */
export const manifest = {
  segment: 'forbidden',
  path: '/organization/$organizationSlug/forbidden',
  title: "You don't have access",
  testId: 'forbidden-page',
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
