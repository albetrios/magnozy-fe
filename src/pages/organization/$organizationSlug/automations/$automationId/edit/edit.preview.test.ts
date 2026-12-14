import { describe, expect, it } from 'vitest';

import {
  dryChipKey,
  dryRunStages,
  previewFocusOf,
  sourceKindOf,
  stageDuration,
  surfaceOfStage,
  surfaceOfStep,
  surfacesOf,
} from './edit.preview.ts';

describe('builder preview model', () => {
  it('picks the source screen by trigger', () => {
    expect(sourceKindOf('comment')).toBe('post');
    expect(sourceKindOf('story_reply')).toBe('story');
    expect(sourceKindOf('dm_keyword')).toBeNull();
    expect(surfacesOf('dm_keyword')).toEqual(['inbox', 'dm']);
    expect(surfacesOf('comment')).toEqual(['src', 'dm']);
  });

  it('maps sections to screens', () => {
    expect(surfaceOfStep('where', 'comment')).toBe('src');
    expect(surfaceOfStep('keywords', 'dm_keyword')).toBe('inbox');
    expect(surfaceOfStep('messages', 'comment')).toBe('dm');
  });

  it('plays three sequences', () => {
    expect(dryRunStages('comment')).toEqual([
      'post',
      'comments',
      'notification',
      'messages',
      'complete',
    ]);
    expect(dryRunStages('story_mention')).toEqual(['story', 'messages', 'complete']);
    expect(dryRunStages('ref_link')).toEqual(['incoming', 'reply', 'complete']);
  });

  it('times each frame', () => {
    expect(stageDuration('post')).toBe(2100);
    expect(stageDuration('notification')).toBe(2300);
    expect(stageDuration('complete')).toBe(1900);
    expect(surfaceOfStage('notification')).toBe('inbox');
    expect(surfaceOfStage('reply')).toBe('dm');
  });

  it('names the dry-run step', () => {
    expect(dryChipKey('messages', 'post')).toBe('preview.dry.messagesComments');
    expect(dryChipKey('messages', 'story')).toBe('preview.dry.messages');
    expect(dryChipKey('comments', 'post')).toBe('preview.dry.comments');
  });

  it('marks the section in view, else the opening section, never mid-run', () => {
    expect(previewFocusOf(null, 'comment', false)).toBe('where');
    expect(previewFocusOf(null, 'story_reply', false)).toBe('story');
    expect(previewFocusOf(null, 'dm_keyword', false)).toBe('keywords');
    expect(previewFocusOf('publicReply', 'comment', false)).toBe('publicReply');
    expect(previewFocusOf('keywords', 'comment', true)).toBeNull();
  });
});
