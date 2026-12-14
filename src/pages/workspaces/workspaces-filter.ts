/** The search field's longest query (workspaces.md, Forms). */
export const WORKSPACE_SEARCH_MAX_LENGTH = 80;

/**
 * Case-insensitive substring match on the name after trimming the query;
 * an empty query keeps every row (workspaces.md, Forms → wsSearch).
 */
export function filterWorkspaces<T extends { name: string }>(
  rows: readonly T[],
  query: string,
): T[] {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return [...rows];
  return rows.filter((row) => row.name.toLocaleLowerCase().includes(needle));
}
