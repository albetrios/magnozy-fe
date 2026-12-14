import { describe, expect, it } from 'vitest';

import {
  clampSwipe,
  settleSwipe,
  swipeTravelLtr,
  swipeTravelRtl,
} from './swipe-row-model.ts';

describe('swipe-row-model (launch §3.5: open 168px, snap 84px)', () => {
  it('opens past the snap point and closes short of it', () => {
    expect(settleSwipe(85, false)).toBe(true);
    expect(settleSwipe(84, false)).toBe(false);
  });

  it('an open row closes once dragged back past the snap point', () => {
    expect(settleSwipe(100, true)).toBe(true);
    expect(settleSwipe(60, true)).toBe(false);
  });

  it('never travels past the actions or backwards', () => {
    expect(clampSwipe(400)).toBe(168);
    expect(clampSwipe(-20)).toBe(0);
  });

  it('opens towards the inline start in both directions', () => {
    expect(swipeTravelLtr(-50)).toBe(50);
    expect(swipeTravelRtl(50)).toBe(50);
  });
});
