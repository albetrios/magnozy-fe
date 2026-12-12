import { afterEach, describe, expect, it } from 'vitest';

import { coachSideOf, coachTargetOf, nextCoachIndex } from './coach-marks.ts';

describe('coach-marks', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('opens below when 180px fit under the target, else above', () => {
    expect(coachSideOf({ top: 10, height: 40 }, 800)).toBe('bottom');
    expect(coachSideOf({ top: 700, height: 40 }, 800)).toBe('top');
  });

  it('skips tips whose target is missing', () => {
    expect(nextCoachIndex(0, (i) => i >= 2)).toBe(2);
    expect(nextCoachIndex(3, () => false)).toBe(-1);
  });

  it('finds a target by its test id', () => {
    document.body.innerHTML = '<button data-testid="nav-inbox">Inbox</button>';
    // jsdom has no layout: getClientRects is empty, so nothing counts as visible.
    expect(coachTargetOf(['nav-inbox'])).toBeNull();
    const button = document.querySelector('button');
    if (button) button.getClientRects = () => [{}] as unknown as DOMRectList;
    expect(coachTargetOf(['missing', 'nav-inbox'])).toBe(button);
  });
});
