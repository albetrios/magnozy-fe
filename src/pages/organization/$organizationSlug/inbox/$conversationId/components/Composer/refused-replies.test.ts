import { describe, expect, it, vi } from 'vitest';

import {
  inPressOrder,
  keepRefusedReply,
  nextSendOrder,
  subscribeRefusedReplies,
  takeRefusedReplies,
} from './refused-replies.ts';

describe('refused replies (#59, lane 12 #3)', () => {
  it('keeps a refused text for its own chat until it is taken, once', () => {
    keepRefusedReply({ conversationId: 'igc_one', text: 'For chat one', order: 1 });
    expect(takeRefusedReplies('igc_two')).toEqual([]);
    expect(takeRefusedReplies('igc_one')).toEqual([{ text: 'For chat one', order: 1 }]);
    expect(takeRefusedReplies('igc_one')).toEqual([]);
  });

  it('keeps every refused text of a chat, never overwriting one (#3)', () => {
    keepRefusedReply({ conversationId: 'igc_one', text: 'First', order: 1 });
    keepRefusedReply({ conversationId: 'igc_one', text: 'Second', order: 2 });
    expect(takeRefusedReplies('igc_one').map((reply) => reply.text)).toEqual([
      'First',
      'Second',
    ]);
  });

  it('gives them back in the order Send was pressed, whichever refusal came first', () => {
    keepRefusedReply({ conversationId: 'igc_one', text: 'Typed second', order: 8 });
    keepRefusedReply({ conversationId: 'igc_one', text: 'Typed first', order: 7 });
    expect(takeRefusedReplies('igc_one').map((reply) => reply.text)).toEqual([
      'Typed first',
      'Typed second',
    ]);
  });

  it('hands every Send a later order than the one before', () => {
    const first = nextSendOrder();
    const second = nextSendOrder();
    expect(second).toBeGreaterThan(first);
  });

  it('sorts a copy by press order, leaving the list as it was', () => {
    const replies = [
      { text: 'b', order: 2 },
      { text: 'a', order: 1 },
    ];
    expect(inPressOrder(replies).map((reply) => reply.text)).toEqual(['a', 'b']);
    expect(replies[0]?.text).toBe('b');
  });

  it('tells the open composers until they unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeRefusedReplies(listener);
    keepRefusedReply({ conversationId: 'igc_one', text: 'Hi', order: 1 });
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    keepRefusedReply({ conversationId: 'igc_one', text: 'Hi again', order: 2 });
    expect(listener).toHaveBeenCalledTimes(1);
    takeRefusedReplies('igc_one');
  });
});
