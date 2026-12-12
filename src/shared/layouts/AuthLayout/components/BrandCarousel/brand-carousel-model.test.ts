import { describe, expect, it } from 'vitest';

import {
  BRAND_SCENE_MS,
  BRAND_SCENES,
  canAdvanceScene,
  nextSceneIndex,
} from './brand-carousel-model.ts';

describe('brand carousel model', () => {
  it('has the four scenes in the design order, 4000ms each', () => {
    expect(BRAND_SCENES.map((scene) => scene.id)).toEqual([
      'reel',
      'story',
      'follower',
      'live',
    ]);
    expect(BRAND_SCENE_MS).toBe(4000);
  });

  it('only the follower scene answers first and collects an email', () => {
    expect(BRAND_SCENES.filter((scene) => scene.replyFirst).map((s) => s.id)).toEqual([
      'follower',
    ]);
    expect(BRAND_SCENES.filter((scene) => scene.hasGot).map((s) => s.id)).toEqual([
      'follower',
    ]);
  });

  it('loops 1 → 4 → 1', () => {
    expect(nextSceneIndex(0, 4)).toBe(1);
    expect(nextSceneIndex(3, 4)).toBe(0);
    expect(nextSceneIndex(0, 0)).toBe(0);
  });

  it('advances only when autoplaying, playing, visible and wide', () => {
    const base = { autoplay: true, paused: false, hidden: false, wide: true };
    expect(canAdvanceScene(base)).toBe(true);
    expect(canAdvanceScene({ ...base, autoplay: false })).toBe(false);
    expect(canAdvanceScene({ ...base, paused: true })).toBe(false);
    expect(canAdvanceScene({ ...base, hidden: true })).toBe(false);
    expect(canAdvanceScene({ ...base, wide: false })).toBe(false);
  });
});
