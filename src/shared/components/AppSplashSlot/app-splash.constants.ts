import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

/**
 * Splash copy lives in `common`: it ships in the entry bundle, so the offline
 * line never waits on a namespace that would itself need the network (Q-S1).
 */
export const SPLASH_NS = I18N_NAMESPACES.common;

/**
 * Key paths for the boot splash's copy (`splash.md:90–99`; KICKOFF §6.1). Only
 * the lazy slot imports this module: the entry-resident shell
 * (`AppSplashSlotLazy`) declares its one key, `label`, itself — importing this
 * table there would put every key and test id on the first paint.
 */
export const SPLASH_KEYS = {
  label: 'splash.label',
  title: 'splash.title',
  sub: 'splash.sub',
  slow: 'splash.slow',
  timeout: {
    message: 'splash.timeout.message',
    reload: 'splash.timeout.reload',
  },
  offline: {
    message: 'splash.offline.message',
    retry: 'splash.offline.retry',
  },
} as const;

/**
 * app-loading.md / D45: the slow line after 8 s, and after 15 s the error
 * notice with Reload (the boot is taking too long to be worth waiting on).
 */
export const SPLASH_SLOW_AT_MS = 8000;
/** How long the boot splash waits before it shows the timeout notice, in milliseconds. */
export const SPLASH_TIMEOUT_AT_MS = 15_000;

/** Stable hooks for the slot's regions (`fe-e2e-testids`). */
export const SPLASH_TEST_IDS = {
  block: 'app-splash-block',
  title: 'app-splash-title',
  progress: 'app-splash-progress',
  slow: 'app-splash-slow',
  timeout: 'app-splash-timeout',
  offline: 'app-splash-offline',
  retry: 'app-splash-retry',
} as const;
