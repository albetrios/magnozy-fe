import { describe, expect, it } from 'vitest';

import { testValues } from '../BuilderSections/builder-test-values.ts';
import { dmBubbles, openingWords } from './preview-bubbles.ts';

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

  it('opens with their words on DM triggers', () => {
    const values = testValues('dm_keyword', {
      keywords: ['price'],
      answersAnything: false,
    });
    expect(openingWords(values)).toBe('price');
    expect(dmBubbles(values, 'price')[0]).toMatchObject({ from: 'them', text: 'price' });
  });
});
