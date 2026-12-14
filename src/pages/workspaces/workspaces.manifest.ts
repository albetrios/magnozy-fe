import i18n from '@/lib/i18n/i18n.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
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
  title: i18n.t('pageTitles.workspaces', { ns: I18N_NAMESPACES.common }),
  testId: 'organization-page',
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
