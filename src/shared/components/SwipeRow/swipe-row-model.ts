import { SWIPE_ROW_PX } from '@/lib/animations/motion-durations.ts';

/**
 * Where a swipe row settles when the finger lifts (launch KICKOFF §3.5,
 * C timings): past the snap point (84px) it opens to the full actions width
 * (168px), otherwise it closes. `offset` is how far the row has travelled
 * towards the inline start (positive = actions showing), whatever the
 * reading direction.
 */
export function settleSwipe(offset: number, wasOpen: boolean): boolean {
  if (wasOpen) return offset > SWIPE_ROW_PX.open - SWIPE_ROW_PX.snap;
  return offset > SWIPE_ROW_PX.snap;
}

/** The row's travel while dragging: never past the actions, never backwards. */
export function clampSwipe(offset: number): number {
  return Math.min(SWIPE_ROW_PX.open, Math.max(0, offset));
}

/**
 * The travel a pointer's horizontal move means: towards the inline start is
 * "open". In LTR that is leftwards (a negative dx).
 */
export function swipeTravelLtr(dx: number): number {
  return -dx;
}

/** The RTL twin of `swipeTravelLtr`: the inline start is rightwards (a positive dx). */
export function swipeTravelRtl(dx: number): number {
  return dx;
}
