import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/** The button's copy lives in `common`: every room that picks a post shows it. */
export const REFRESH_POSTS_NS = I18N_NAMESPACES.common;

/** Key paths of the Refresh button's copy. */
export const REFRESH_POSTS_KEYS = {
  action: 'refreshPosts.action',
  label: 'refreshPosts.label',
  hint: 'refreshPosts.hint',
  added: 'refreshPosts.added',
  upToDate: 'refreshPosts.upToDate',
  reconnect: 'refreshPosts.reconnect',
  unavailable: 'refreshPosts.unavailable',
} as const;

/** Test ids of the Refresh button and its hint. */
export const REFRESH_POSTS_TEST_IDS = {
  button: 'refresh-posts',
  hint: 'refresh-posts-hint',
} as const;
