import { describe, expect, it } from 'vitest';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { dmBubbles, openingWords, stepOfBubble } from './preview-bubbles.ts';

describe('preview bubbles', () => {
  it('builds the thread from the switched-on parts', () => {
    const values = testValues('comment', {
      helloOn: true,
      followOn: false,
      emailOn: false,
      phoneOn: false,
    });
    const bubbles = dmBubbles(values, null);
    expect(bubbles[0]?.id).toBe('hello');
    expect(bubbles.at(-1)?.text).toBe('Here it is');
  });

  it.each([
    'ref_link',
    'starter_question',
    'story_reply',
    'story_mention',
    'story_repost',
    'shared_post',
    'first_message',
    'default_reply',
    'tag_added',
    'tag_removed',
    'ad_message',
  ])('draws no hello on %s, though it is on (bug 35)', (start) => {
    const bubbles = dmBubbles(testValues(start, { helloOn: true }), null);
    expect(bubbles.map((bubble) => bubble.id)).not.toContain('hello');
    expect(bubbles.map((bubble) => bubble.id)).not.toContain('hello-tap');
  });

  it('opens with their words on DM triggers', () => {
    const values = testValues('dm_keyword', {
      keywords: ['price'],
      answersAnything: false,
    });
    expect(openingWords(values)).toBe('price');
    expect(dmBubbles(values, 'price')[0]).toMatchObject({ from: 'them', text: 'price' });
  });

  it('maps every bubble to the builder section it comes from', () => {
    expect(stepOfBubble('opening')).toBe('keywords');
    expect(stepOfBubble('hello-tap')).toBe('hello');
    expect(stepOfBubble('follow')).toBe('follow');
    expect(stepOfBubble('phone')).toBe('collect');
    expect(stepOfBubble('msg_x')).toBe('messages');
  });
});
