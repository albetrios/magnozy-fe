/** The workspaces island's test ids — the row's tags. */
export const WORKSPACES_TEST_IDS = {
  /** "Paused" on a paused team's row (#77). */
  paused: (slug: string) => `organization-picker-paused-${slug}`,
} as const;
