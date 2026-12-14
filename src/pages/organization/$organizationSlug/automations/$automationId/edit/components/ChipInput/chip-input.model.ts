/** Pure: the list with `draft` added — trimmed, case-blind unique, within `max` — or why not. */
export function addChip(
  list: readonly string[],
  draft: string,
  { max, lowercase = false }: { max: number; lowercase?: boolean },
): { next: string[] } | { refused: 'empty' | 'duplicate' | 'limit' } {
  const chip = lowercase ? draft.trim().toLowerCase() : draft.trim();
  if (!chip) return { refused: 'empty' };
  if (list.some((item) => item.toLowerCase() === chip.toLowerCase()))
    return { refused: 'duplicate' };
  if (list.length >= max) return { refused: 'limit' };
  return { next: [...list, chip] };
}

/** Pure: the list with every new suggestion added (case-blind unique), stopping at `max`. */
export function mergeChips(
  list: readonly string[],
  suggestions: readonly string[],
  max: number,
): string[] {
  let next = [...list];
  for (const suggestion of suggestions) {
    const result = addChip(next, suggestion, { max });
    if ('next' in result) next = result.next;
  }
  return next;
}
