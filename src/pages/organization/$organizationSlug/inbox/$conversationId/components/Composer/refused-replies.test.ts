import { describe, expect, it, vi } from 'vitest';

import {
  keepRefusedReply,
  putBack,
  subscribeRefusedReplies,
  takeRefusedReplies,
} from './refused-replies.ts';

describe('refused replies (#59, Round 3 bug 12)', () => {
  it('keeps every refused text for its own chat, in order, until taken once', () => {
    keepRefusedReply({ conversationId: 'igc_one', text: 'First' });
    keepRefusedReply({ conversationId: 'igc_one', text: 'Second' });
    expect(takeRefusedReplies('igc_two')).toEqual([]);
    expect(takeRefusedReplies('igc_one')).toEqual(['First', 'Second']);
    expect(takeRefusedReplies('igc_one')).toEqual([]);
  });

  it('tells the open composers until they unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeRefusedReplies(listener);
    keepRefusedReply({ conversationId: 'igc_one', text: 'Hi' });
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    keepRefusedReply({ conversationId: 'igc_one', text: 'Hi again' });
    expect(listener).toHaveBeenCalledTimes(1);
    takeRefusedReplies('igc_one');
  });

  it.each([
    { name: 'an empty box', draft: '', restored: '', after: 'B' },
    { name: 'after the one before', draft: 'A', restored: 'A', after: 'A\nB' },
    { name: 'ahead of a new draft', draft: 'typing', restored: '', after: 'B\ntyping' },
    { name: 'between both', draft: 'A\ntyping', restored: 'A', after: 'A\nB\ntyping' },
    {
      name: 'a new draft that begins alike',
      draft: 'High',
      restored: 'Hi',
      after: 'B\nHigh',
    },
    { name: 'a restored text edited since', draft: 'Z', restored: 'A', after: 'B\nZ' },
  ])('puts a text back: $name', ({ draft, restored, after }) => {
    expect(putBack({ draft, restored, texts: ['B'] }).draft).toBe(after);
  });
});
