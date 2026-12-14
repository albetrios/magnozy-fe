import i18n from '@/lib/i18n/i18n.ts';
import type { PageManifest } from '@/lib/routes/page-manifest.ts';

import { AUTH_NS, CALLBACK_ERROR_MANIFEST } from './callback-error.constants.ts';

/**
 * Sign-in failed — leaf island (`/auth/callback-error`, D10). The identity
 * provider came back cancelled or with an error. Public.
 */
export const manifest = {
  segment: 'callback-error',
  path: '/auth/callback-error',
  title: i18n.t(CALLBACK_ERROR_MANIFEST.titleKey, { ns: AUTH_NS }),
  testId: CALLBACK_ERROR_MANIFEST.testId,
  permission: null,
  kind: 'leaf',
  children: [],
} as const satisfies PageManifest;
