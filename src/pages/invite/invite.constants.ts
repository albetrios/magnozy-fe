import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';

export { AUTH_KEYS, AUTH_NS };

/** Stable `data-testid` values for the accept-invite page and its card. */
export const ACCEPT_INVITE_TEST_IDS = {
  page: 'accept-invite-page',
  card: 'accept-invite-card',
  loading: 'accept-invite-loading',
  title: 'accept-invite-title',
  role: 'accept-invite-role',
  primary: 'accept-invite-primary',
  decline: 'accept-invite-decline',
  cardError: 'accept-invite-card-error',
} as const;

/** The accept-invite page's route manifest: its title key and the page's test id. */
export const ACCEPT_INVITE_MANIFEST = {
  titleKey: AUTH_KEYS.manifest.acceptInvite,
  testId: ACCEPT_INVITE_TEST_IDS.page,
} as const;
