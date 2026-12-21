import { describe, expect, it } from 'vitest';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { startBoundValuesFor } from './change-start.model.ts';

const CLEARED_TARGET = {
  targetScope: 'any',
  targetMediaId: '',
  targetStoryId: '',
  targetStartsAt: '',
  targetEndsAt: '',
};

describe('startBoundValuesFor', () => {
  it('clears a specific story and its keywords for a start that takes neither (#48)', () => {
    const storyReply = testValues('story_reply', {
      targetScope: 'specific',
      targetStoryId: '1789',
      keywords: ['sale'],
    });
    expect(startBoundValuesFor(storyReply, 'story_mention')).toEqual({
      ...CLEARED_TARGET,
      keywords: [],
    });
  });

  it('moves a post target back to any for a start that picks a story, keeping its words', () => {
    const comment = testValues('comment', {
      targetScope: 'between',
      targetStartsAt: '2026-12-01T10:00',
      targetEndsAt: '2026-12-02T10:00',
      targetMediaId: '42',
      keywords: ['guide'],
    });
    expect(startBoundValuesFor(comment, 'story_reply')).toEqual({
      ...CLEARED_TARGET,
      keywords: ['guide'],
    });
  });

  it('keeps the target and the words when the start picks them in the same section', () => {
    const comment = testValues('comment', {
      targetScope: 'specific',
      targetMediaId: '42',
      keywords: ['guide'],
    });
    expect(startBoundValuesFor(comment, 'comment')).toEqual({
      ...CLEARED_TARGET,
      targetScope: 'specific',
      targetMediaId: '42',
      keywords: ['guide'],
    });
  });

  it('sends a start without a target section to any, even from a stale scope', () => {
    const keywordDm = testValues('dm_keyword', {
      targetScope: 'next',
      keywords: ['price'],
    });
    expect(startBoundValuesFor(keywordDm, 'mention')).toEqual({
      ...CLEARED_TARGET,
      keywords: ['price'],
    });
  });
});
