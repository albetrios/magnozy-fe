import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';

export { AUTH_KEYS, AUTH_NS };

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

export const ACCEPT_INVITE_MANIFEST = {
  titleKey: AUTH_KEYS.manifest.acceptInvite,
  testId: ACCEPT_INVITE_TEST_IDS.page,
} as const;
