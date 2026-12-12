import { MESSAGE_WAITS } from '../../edit.contracts.ts';

/** Pure: the next wait in the cycle (Right away → 1m → 5m → 1h → 23h → Right away). */
export function nextWait(minutes: number): number {
  const at = MESSAGE_WAITS.findIndex((wait) => wait === minutes);
  return MESSAGE_WAITS[(at + 1) % MESSAGE_WAITS.length] ?? 0;
}

/** Pure: the wait shown for a saved value off the cycle — the nearest step at or above it. */
export function shownWait(minutes: number): number {
  return (
    MESSAGE_WAITS.find((wait) => wait >= minutes) ??
    MESSAGE_WAITS[MESSAGE_WAITS.length - 1] ??
    0
  );
}
