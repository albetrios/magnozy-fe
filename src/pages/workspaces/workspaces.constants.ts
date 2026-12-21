/** The workspaces island's test ids — one workspace row's. */
export const WORKSPACES_TEST_IDS = {
  /** The row's link into the workspace. */
  option: (slug: string) => `organization-picker-option-${slug}`,
  /** The star that makes the workspace the one `/` opens. */
  makeDefault: (slug: string) => `organization-picker-default-${slug}`,
  /** "Paused" on a paused team's row (#77). */
  paused: (slug: string) => `organization-picker-paused-${slug}`,
} as const;
