import { platformConfig } from '@/core/config/env.ts';

/**
 * The support address "Contact support" writes to (D46), from
 * `VITE_SUPPORT_EMAIL` through `platformConfig` (L52). Unset, it is `null` and
 * the action shows a not-set-up toast — a mailto with no address would open an empty draft.
 */
export const SUPPORT_EMAIL: string | null = platformConfig.supportEmail ?? null;

/** Stable `data-testid` values for the paused (suspended) workspace page. */
export const PAUSED_TEST_IDS = {
  page: 'suspended-page',
  switchWorkspace: 'suspended-switch-organization',
  contactSupport: 'paused-contact-support',
  openBilling: 'paused-open-billing',
} as const;
