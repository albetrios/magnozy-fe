/**
 * The four coach-mark tips after onboarding (onboarding.md › Popups; H:6489–6511). Each
 * points at a real shell control, by the shell's own test ids; the first one on screen wins
 * (top bar on desktop, dock on mobile), and a tip whose target is missing is skipped.
 */
export const COACH_TIPS = [
  { id: 'identity', targets: ['identity-button'] },
  { id: 'create', targets: ['automations-new', 'dock-new-automation'] },
  { id: 'inbox', targets: ['nav-inbox'] },
  { id: 'you', targets: ['user-menu-trigger'] },
] as const;

/**
 * Stable `data-testid` values for the onboarding landing's coach-mark popover and its
 * buttons.
 */
export const COACH_TEST_IDS = {
  popover: 'coach-mark',
  next: 'coach-mark-next',
  skip: 'coach-mark-skip',
} as const;

/** When the tips start after landing: after the confetti (live) or right away (welcome). */
export const COACH_DELAY_MS = { live: 1400, welcome: 700 } as const;

/** The popover's height the prototype plans for (H:6601): below the target if it fits. */
const COACH_ROOM_PX = 180;

/** Pure: below the target when 180px fit under it, else above. */
export function coachSideOf(
  rect: { top: number; height: number },
  viewportHeight: number,
): 'bottom' | 'top' {
  return rect.top + rect.height + COACH_ROOM_PX < viewportHeight ? 'bottom' : 'top';
}

/** The visible element for a tip, or `null` (hidden copies — `display: none` — do not count). */
export function coachTargetOf(
  targets: readonly string[],
  root: ParentNode = document,
): HTMLElement | null {
  for (const id of targets) {
    for (const element of root.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`)) {
      if (element.getClientRects().length > 0) return element;
    }
  }
  return null;
}

/** Pure: the next tip from `from` (inclusive) whose target is on screen, or -1 when none is left. */
export function nextCoachIndex(
  from: number,
  hasTarget: (index: number) => boolean,
): number {
  for (let index = Math.max(0, from); index < COACH_TIPS.length; index += 1) {
    if (hasTarget(index)) return index;
  }
  return -1;
}
