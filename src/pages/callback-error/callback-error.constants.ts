import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';

export { AUTH_KEYS, AUTH_NS };

export const CALLBACK_ERROR_TEST_IDS = {
  page: 'callback-error-page',
  content: 'callback-error-content',
  back: 'callback-error-back',
} as const;

export const CALLBACK_ERROR_MANIFEST = {
  titleKey: AUTH_KEYS.manifest.callbackError,
  testId: CALLBACK_ERROR_TEST_IDS.page,
} as const;
