/**
 * The support address "Contact support" writes to (D46). It comes from the new
 * `VITE_SUPPORT_EMAIL` through `platformConfig` once that variable lands (the
 * lead's env row, L52); until then it is `null` and the action is not drawn —
 * a mailto with no address would open an empty draft.
 */
export const SUPPORT_EMAIL: string | null = null;

export const PAUSED_TEST_IDS = {
  page: 'suspended-page',
  switchWorkspace: 'suspended-switch-organization',
  contactSupport: 'paused-contact-support',
  openBilling: 'paused-open-billing',
} as const;
