import { describe, expect, it } from 'vitest';

import {
  isUntestedTrigger,
  placeOfTrigger,
  PLACES,
  scratchSeed,
  START_OPTIONS,
  startOptionOf,
} from './start-catalog.ts';

describe('start catalog', () => {
  it('has rows in every place', () => {
    for (const place of PLACES) {
      expect(START_OPTIONS.some((option) => option.place === place)).toBe(true);
    }
  });

  it('hides the New follower start (D11)', () => {
    expect(startOptionOf('new_follower')).toBeNull();
  });

  it('keeps @mention in the list but never starts it — it waits on Meta (bug 49)', () => {
    expect(isUntestedTrigger('mention')).toBe(true);
    expect(isUntestedTrigger('comment')).toBe(false);
    expect(START_OPTIONS.some((option) => option.id === 'mention')).toBe(true);
    expect(startOptionOf('mention')).toBeNull();
    expect(placeOfTrigger('mention')).toBe('post');
  });

  it('turns follow on outside DMs and hello off for welcomes', () => {
    expect(scratchSeed('comment')).toMatchObject({
      follow: true,
      hello: true,
      answersAnything: false,
    });
    expect(scratchSeed('first_message')).toMatchObject({
      follow: false,
      hello: false,
      answersAnything: true,
    });
    expect(scratchSeed('starter_question').starterQuestions).toBe(true);
  });

  it('seeds the recipes', () => {
    expect(startOptionOf('recipe-follow')?.seed).toMatchObject({
      trigger: 'comment',
      follow: true,
    });
    expect(startOptionOf('recipe-email')?.seed).toMatchObject({
      follow: false,
      email: true,
    });
  });

  it('opens switch mode on the trigger place', () => {
    expect(placeOfTrigger('ad_message')).toBe('ad');
    expect(placeOfTrigger('tag_removed')).toBe('other');
  });
});
