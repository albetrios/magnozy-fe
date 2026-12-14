/** Pure: whether no automation in the cached lists has ever been live (the first-live toast). */
export function isFirstLiveOf(lists: readonly unknown[]): boolean {
  return !lists.some(
    (rows) =>
      Array.isArray(rows) &&
      rows.some((row: unknown) => {
        const status = (row as { status?: unknown } | null)?.status;
        return status === 'live' || status === 'paused';
      }),
  );
}
