const RECENT_PER_PICKER = 3;
const RECENT_MAX = 60;

/** The ids most recently picked in one picker, newest first. */
export function recentPicksFor(
  recentPicks: readonly string[],
  pickerKey: string,
): string[] {
  const prefix = `${pickerKey}:`;
  return recentPicks
    .filter((entry) => entry.startsWith(prefix))
    .map((entry) => entry.slice(prefix.length));
}

/** `recentPicks` after picking `id` in `pickerKey`: newest first, 3 per picker, 60 in all. */
export function withRecentPick(
  recentPicks: readonly string[],
  pickerKey: string,
  id: string,
): string[] {
  const entry = `${pickerKey}:${id}`;
  const others = recentPicks.filter((existing) => existing !== entry);
  const samePicker = others.filter((existing) => existing.startsWith(`${pickerKey}:`));
  const dropped = new Set(samePicker.slice(RECENT_PER_PICKER - 1));
  return [entry, ...others.filter((existing) => !dropped.has(existing))].slice(
    0,
    RECENT_MAX,
  );
}
