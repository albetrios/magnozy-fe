import { describe, expect, it, vi } from 'vitest';

import {
  keepRefusedReply,
  subscribeRefusedReplies,
  takeRefusedReply,
} from './refused-replies.ts';

describe('refused replies (#59)', () => {
  it('keeps a refused text for its own chat until it is taken, once', () => {
    keepRefusedReply({ conversationId: 'igc_one', text: 'For chat one' });
    expect(takeRefusedReply('igc_two')).toBeUndefined();
    expect(takeRefusedReply('igc_one')).toBe('For chat one');
    expect(takeRefusedReply('igc_one')).toBeUndefined();
  });

  it('tells the open composers until they unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = subscribeRefusedReplies(listener);
    keepRefusedReply({ conversationId: 'igc_one', text: 'Hi' });
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    keepRefusedReply({ conversationId: 'igc_one', text: 'Hi again' });
    expect(listener).toHaveBeenCalledTimes(1);
    takeRefusedReply('igc_one');
  });
});
