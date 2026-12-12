import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';

export { AUTH_KEYS, AUTH_NS };

/**
 * Stable `data-testid` values for the sign-in callback-error page (page, content, back
 * link).
 */
export const CALLBACK_ERROR_TEST_IDS = {
  page: 'callback-error-page',
  content: 'callback-error-content',
  back: 'callback-error-back',
} as const;

/** The callback-error page's route manifest: its title key and the page's test id. */
export const CALLBACK_ERROR_MANIFEST = {
  titleKey: AUTH_KEYS.manifest.callbackError,
  testId: CALLBACK_ERROR_TEST_IDS.page,
} as const;
