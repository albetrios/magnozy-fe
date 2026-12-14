import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { AUTH_KEYS } from '@/shared/auth/auth-shell.constants.ts';

/** The auth-shell namespace (the same one `AUTH_NS` names) — written out so the key gate reads it. */
export const AUTH_NS = I18N_NAMESPACES.auth;

export const CALLBACK_TEST_IDS = {
  page: 'callback-page',
  signing: 'callback-signing',
  otherBrowser: 'callback-other-browser',
  otherBrowserSignIn: 'callback-other-browser-sign-in',
} as const;

/** The provider return's copy (sign-in.md "Provider return"). */
export const CALLBACK_KEYS = {
  signingTitle: 'callback.signingTitle',
  signingBody: 'callback.signingBody',
} as const;

export const CALLBACK_MANIFEST = {
  titleKey: AUTH_KEYS.manifest.callback,
  testId: CALLBACK_TEST_IDS.page,
} as const;
