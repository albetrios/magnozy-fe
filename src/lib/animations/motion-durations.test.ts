import { describe, expect, it } from 'vitest';

import { MOTION_MS, SWIPE_ROW_PX } from './motion-durations.ts';

describe('MOTION_MS (KICKOFF §3.5)', () => {
  it.each([
    ['toast', 2200],
    ['undoToast', 7000],
    ['sheet', 340],
    ['drawer', 260],
    ['dialogPop', 220],
    ['toastIn', 280],
    ['swipe', 220],
    ['longPress', 480],
    ['confetti', 2000],
    ['confettiStill', 1400],
    ['carouselScene', 4000],
    ['carouselFade', 450],
    ['carouselBubble', 400],
  ] as const)('%s is %ims', (name, ms) => {
    expect(MOTION_MS[name]).toBe(ms);
  });

  it('a swipe row opens 168px and snaps past 84px', () => {
    expect(SWIPE_ROW_PX).toEqual({ open: 168, snap: 84 });
  });
});
