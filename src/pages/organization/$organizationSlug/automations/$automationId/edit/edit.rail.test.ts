import { describe, expect, it } from 'vitest';

import { TRIGGER_TYPES } from '../../shared/automation-contracts.ts';
import { railSteps } from './edit.rail.ts';

describe('railSteps (D38)', () => {
  it('gives post comments every step', () => {
    expect(railSteps('comment')).toEqual([
      'where',
      'keywords',
      'publicReply',
      'hello',
      'follow',
      'collect',
      'messages',
      'tags',
    ]);
  });

  it('drops "where" for live comments', () => {
    expect(railSteps('live_comment')[0]).toBe('keywords');
  });

  it('gives story replies the story picker and no hello', () => {
    expect(railSteps('story_reply')).toEqual([
      'story',
      'keywords',
      'follow',
      'collect',
      'messages',
      'tags',
    ]);
  });

  it('lets DM keywords say hello', () => {
    expect(railSteps('dm_keyword')).toContain('hello');
  });

  it('adds questions and ref codes', () => {
    expect(railSteps('starter_question')).toContain('questions');
    expect(railSteps('ref_link')).toContain('refCode');
  });

  it('keeps any-message triggers to the common steps', () => {
    expect(railSteps('first_message')).toEqual(['follow', 'collect', 'messages', 'tags']);
  });

  it('offers the public reply only where magnozy-be posts one: post and ad comments (#37)', () => {
    expect(
      TRIGGER_TYPES.filter((trigger) => railSteps(trigger).includes('publicReply')),
    ).toEqual(['comment', 'ad_comment']);
  });
});
