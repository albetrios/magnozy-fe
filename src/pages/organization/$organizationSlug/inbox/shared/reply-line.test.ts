import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { sendInTurn } from './reply-line.ts';

describe('sendInTurn (Round 3 bug 12)', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1' });
  });

  it('sends one chat in order, also after a failure, and never holds another chat', async () => {
    const first = Promise.withResolvers<void>();
    const sent: string[] = [];
    const go = (conversationId: string, name: string, wait?: Promise<void>) =>
      sendInTurn({
        conversationId,
        organizationId: 'org_1',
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

  it('refuses a reply whose turn comes after the member moved to another workspace', async () => {
    const first = Promise.withResolvers<void>();
    const line = { conversationId: 'igc_one', organizationId: 'org_1' };
    const sendFirst = vi.fn(() => first.promise);
    const sending = sendInTurn({ ...line, send: sendFirst });
    await vi.waitFor(() => expect(sendFirst).toHaveBeenCalled());
    const send = vi.fn();
    const waiting = expect(sendInTurn({ ...line, send })).rejects.toMatchObject({
      code: 'WORKSPACE_SWITCHED',
    });
    useOrganizationStore.setState({ organizationId: 'org_2' });
    first.resolve();
    await sending;
    await waiting;
    expect(send).not.toHaveBeenCalled();
  });
});
