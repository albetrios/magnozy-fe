/** Downward scroll (px) that compacts the dock, and upward scroll that restores it (H:4824). */
const DOCK_COMPACT_DELTA = 8;
/** The dock never compacts this close to the top. */
const DOCK_COMPACT_MIN_Y = 24;

/** Scroll-tracking state that decides when the dock collapses to its compact form. */
export interface DockScroll {
  compact: boolean;
  /** Scroll accumulated in the current direction. */
  run: number;
  lastY: number;
}

/**
 * Pure: the dock's next compact state for a scroll to `y` in a region whose
 * end is at `maxY`. More than 8px of downward scroll past y 24 (and not at
 * the end) compacts it; 8px back up, or either end, restores it.
 */
export function nextDockScroll(state: DockScroll, y: number, maxY: number): DockScroll {
  const delta = y - state.lastY;
  const atEnd = y <= 0 || y >= maxY - 1;
  if (atEnd) return { compact: false, run: 0, lastY: y };
  const run = Math.sign(delta) === Math.sign(state.run) ? state.run + delta : delta;
  if (run > DOCK_COMPACT_DELTA && y > DOCK_COMPACT_MIN_Y) {
    return { compact: true, run, lastY: y };
  }
  if (run < -DOCK_COMPACT_DELTA) return { compact: false, run, lastY: y };
  return { ...state, run, lastY: y };
}
