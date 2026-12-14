/**
 * The connect island's own selectors. The flow's stage selectors live with the flow in
 * `@/shared/channel-connect/channel-connect.constants.ts` (shared with onboarding, L18);
 * the sheet root is this page's, so its manifest `testId` stays in the island.
 */
export const CONNECT_PAGE_TEST_IDS = {
  sheet: 'connect-sheet',
} as const;
