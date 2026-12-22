import { describe, expect, it } from 'vitest';

import { guardUnsentReply, sendInTurn } from './reply-line.ts';

/** Whether closing the tab would ask first. */
function asksBeforeLeaving(): boolean {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
}

describe('sendInTurn (Round 3 bug 12)', () => {
  it('sends one chat in order, also after a failure, and never holds another chat', async () => {
    const first = Promise.withResolvers<void>();
    const sent: string[] = [];
    const go = (conversationId: string, name: string, wait?: Promise<void>) =>
      sendInTurn({
        conversationId,
        send: async () => {
          sent.push(name);
          await wait;
        },
      });
    const failing = go('igc_one', 'first', first.promise);
    const second = go('igc_one', 'second');
    const third = go('igc_one', 'third');
    await go('igc_two', 'other chat');
    expect(sent).toEqual(['first', 'other chat']);
    first.reject(new Error('refused'));
    await expect(failing).rejects.toThrow('refused');
    await Promise.all([second, third]);
    expect(sent).toEqual(['first', 'other chat', 'second', 'third']);
  });
});

describe('guardUnsentReply', () => {
  it('asks before the tab closes until every reply is answered', async () => {
    const one = Promise.withResolvers<void>();
    const two = Promise.withResolvers<void>();
    expect(asksBeforeLeaving()).toBe(false);
    guardUnsentReply(one.promise);
    guardUnsentReply(two.promise);
    one.resolve();
    await one.promise;
    expect(asksBeforeLeaving()).toBe(true);
    two.reject(new Error('refused'));
    await two.promise.catch(() => undefined);
    expect(asksBeforeLeaving()).toBe(false);
  });
});
