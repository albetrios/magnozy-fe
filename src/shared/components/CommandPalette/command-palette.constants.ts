import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/**
 * The command menu's organization copy lives in `app`: its groups only render
 * in the org shell, which loads that namespace before it draws. The eager
 * dialog, its input and the platform rows keep `layout` / `common`.
 */
export const COMMAND_MENU_NS = I18N_NAMESPACES.app;

/** Key paths for the command menu. */
export const COMMAND_MENU_KEYS = {
  results: 'commandMenu.results',
  groups: {
    goTo: 'commandMenu.groups.goTo',
  },
  screen: 'commandMenu.screen',
  move: 'commandMenu.move',
  open: 'commandMenu.open',
} as const;

/** Rows per group. */
export const COMMAND_MENU_LIMITS = {
  goTo: 4,
} as const;
