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
    const bubbles = dmBubbles(values, null, 'Sunny');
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
    const bubbles = dmBubbles(testValues(start, { helloOn: true }), null, 'Sunny');
    expect(bubbles.map((bubble) => bubble.id)).not.toContain('hello');
    expect(bubbles.map((bubble) => bubble.id)).not.toContain('hello-tap');
  });

  it('opens with their words on DM triggers', () => {
    const values = testValues('dm_keyword', {
      keywords: ['price'],
      answersAnything: false,
    });
    expect(openingWords(values)).toBe('price');
    expect(dmBubbles(values, 'price', 'Sunny')[0]).toMatchObject({
      from: 'them',
      text: 'price',
    });
  });

  it('shows {name} as sent: her name in our texts and buttons, her own words as typed (bug 11)', () => {
    const values = testValues('dm_keyword', {
      helloOn: true,
      helloText: 'Hi {name}',
      helloButtons: [{ title: 'Yes, {name}', action: 'next' }],
      messages: [
        {
          kind: 'text',
          id: 'msg_a',
          text: 'Here you go {name}',
          links: [{ title: 'For {name}', url: 'https://shop.example' }],
          waitMinutes: 0,
        },
      ],
    });
    const [opening, ...ours] = dmBubbles(values, 'my {name}', 'Sunny');
    expect(opening?.text).toBe('my {name}');
    expect(ours.map(({ text, buttons }) => [text, ...buttons])).toEqual(
      expect.arrayContaining([
        ['Hi Sunny', 'Yes, Sunny'],
        ['Yes, Sunny'],
        ['Here you go Sunny', 'For Sunny'],
      ]),
    );
  });

  it('maps every bubble to the builder section it comes from', () => {
    expect(stepOfBubble('opening')).toBe('keywords');
    expect(stepOfBubble('hello-tap')).toBe('hello');
    expect(stepOfBubble('follow')).toBe('follow');
    expect(stepOfBubble('phone')).toBe('collect');
    expect(stepOfBubble('msg_x')).toBe('messages');
  });
});
