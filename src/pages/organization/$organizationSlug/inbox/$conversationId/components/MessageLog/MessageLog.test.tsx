import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { messageFixture } from '../../../shared/inbox.fixtures.ts';
import { listMessages } from '../../../shared/inbox-api.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { inboxQueryKeys } from '../../../shared/inbox-query-keys.ts';
import { MessageLog } from './MessageLog.tsx';

const can = vi.hoisted(() => ({ value: true }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.value }));
vi.mock('../../../shared/inbox-api.ts', () => ({
  listMessages: vi.fn(async () => ({
    rows: [
      messageFixture({ id: 'igm_2', text: 'Second', sent_at: '2026-12-12T10:05:00Z' }),
      messageFixture({ id: 'igm_1', text: 'First' }),
    ],
    next: null,
    hasMore: false,
  })),
  retryReply: vi.fn(),
}));

describe('MessageLog', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('shows messages oldest first', async () => {
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    const first = await screen.findByText('First');
    const second = screen.getByText('Second');
    expect(
      first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId('inbox-log')).toBeInTheDocument();
  });
});

describe('MessageLog on a reply that was not sent (Round 3 bug 13)', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    vi.mocked(listMessages).mockResolvedValueOnce({
      rows: [
        messageFixture({
          id: 'igm_failed',
          text: 'Not delivered',
          sender_type: 'team_member',
          send_status: 'failed',
        }),
      ],
      next: null,
      hasMore: false,
    });
  });
  afterEach(() => {
    can.value = true;
  });

  it('says "Not sent" without Retry to someone who may not reply', async () => {
    can.value = false;
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    await screen.findByText('Not delivered');
    expect(screen.getByText('Not sent')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-retry')).not.toBeInTheDocument();
  });

  it('offers Retry to someone who may', async () => {
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    await screen.findByText('Not delivered');
    expect(screen.getByTestId('inbox-retry')).toBeInTheDocument();
  });
});

/** The height jsdom gives the log: 100 pixels a message, in a pane that shows three. */
const MESSAGE_HEIGHT = 100;
const PANE_HEIGHT = 300;

describe('MessageLog keeps the place (Round 3 bug 11)', () => {
  const minute = (at: number) => `2026-12-12T10:${String(at).padStart(2, '0')}:00Z`;
  const row = (at: number, overrides: Partial<Message> = {}) =>
    messageFixture({
      id: `igm_at_${at}`,
      text: `Message ${at}`,
      sent_at: minute(at),
      ...overrides,
    });
  /** Ten messages, minutes 10–19, newest first. */
  const opened = Array.from({ length: 10 }, (_, index) => row(19 - index));
  const key = inboxQueryKeys.messages('org_1', 'igc_1');

  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (
      this: Element,
    ) {
      return this.querySelectorAll('[data-slot="chat-bubble"]').length * MESSAGE_HEIGHT;
    });
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(PANE_HEIGHT);
    // Each message stands under the ones before it, moved up by the scroll.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const bubbles = [...document.querySelectorAll('[data-slot="chat-bubble"]')];
      const at = bubbles.findIndex((bubble) => this.contains(bubble));
      const scrolled = this.closest('[role="log"]')?.scrollTop ?? 0;
      const isLine = this.tagName === 'LI' && at !== -1;
      const top = isLine ? at * MESSAGE_HEIGHT - scrolled : 0;
      return DOMRect.fromRect({ y: top, height: isLine ? MESSAGE_HEIGHT : 0 });
    });
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function openLog() {
    const { queryClient } = renderWithProviders(
      <MessageLog conversationId="igc_1" handle="@sunny" />,
    );
    await screen.findByText('First');
    const show = async (rows: Message[]) => {
      act(() => {
        queryClient.setQueryData(key, {
          pages: [{ rows, next: null, hasMore: false }],
          pageParams: [undefined],
        });
      });
      await waitFor(() =>
        expect(document.querySelectorAll('[data-slot="chat-bubble"]')).toHaveLength(
          rows.length,
        ),
      );
    };
    await show(opened);
    const log = screen.getByTestId('inbox-log');
    const scrollTo = (top: number) => {
      log.scrollTop = top;
      fireEvent.scroll(log);
    };
    return { log, show, scrollTo };
  }

  it('opens at the newest message and follows while it is there', async () => {
    const { log, show } = await openLog();
    expect(log.scrollTop).toBe(1000);
    await show([row(20), ...opened]);
    expect(log.scrollTop).toBe(1100);
    expect(screen.queryByTestId('inbox-new-messages')).not.toBeInTheDocument();
  });

  it('stays put while the member reads above, and counts what arrived', async () => {
    const { log, show, scrollTo } = await openLog();
    scrollTo(100);
    await show([row(20), ...opened]);
    expect(log.scrollTop).toBe(100);
    expect(screen.getByTestId('inbox-new-messages')).toHaveTextContent('1 new message');
    await show([row(21), row(20), ...opened]);
    expect(log.scrollTop).toBe(100);
    expect(screen.getByTestId('inbox-new-messages')).toHaveTextContent('2 new messages');
  });

  it('goes to the newest message on the button, which then goes away', async () => {
    const { log, show, scrollTo } = await openLog();
    scrollTo(100);
    await show([row(20), ...opened]);
    fireEvent.click(screen.getByTestId('inbox-new-messages'));
    expect(log.scrollTop).toBe(1100);
    expect(screen.queryByTestId('inbox-new-messages')).not.toBeInTheDocument();
    expect(log).toHaveFocus();
  });

  it('drops the button once the member scrolls back down', async () => {
    const { show, scrollTo } = await openLog();
    scrollTo(100);
    await show([row(20), ...opened]);
    scrollTo(800);
    expect(screen.queryByTestId('inbox-new-messages')).not.toBeInTheDocument();
  });

  it("goes to the member's own reply, and does not count it as news", async () => {
    const { log, show, scrollTo } = await openLog();
    scrollTo(100);
    const pending = row(20, {
      id: 'pending_one',
      sender_type: 'team_member',
      send_status: 'sending',
    });
    await show([pending, ...opened]);
    expect(log.scrollTop).toBe(1100);
    expect(screen.queryByTestId('inbox-new-messages')).not.toBeInTheDocument();
  });

  it('keeps the line being read when the oldest message falls off the pages read again', async () => {
    const { log, show, scrollTo } = await openLog();
    scrollTo(250);
    await show([row(20), ...opened.slice(0, -1)]);
    // One message fewer above: the same line, 100 pixels further up the log.
    expect(log.scrollTop).toBe(150);
    expect(screen.getByTestId('inbox-new-messages')).toHaveTextContent('1 new message');
  });

  it('opens another chat, and the first one again, at the newest message', async () => {
    const Switchable = () => {
      const [id, setId] = useState('igc_1');
      return (
        <>
          <button type="button" onClick={() => setId(id === 'igc_1' ? 'igc_2' : 'igc_1')}>
            other
          </button>
          <MessageLog conversationId={id} handle="@sunny" />
        </>
      );
    };
    const few = await listMessages('igc_2');
    vi.mocked(listMessages).mockImplementation(async (id) =>
      id === 'igc_1' ? { rows: opened, next: null, hasMore: false } : few,
    );
    renderWithProviders(<Switchable />);
    await screen.findByText('Message 19');
    const log = screen.getByTestId('inbox-log');
    log.scrollTop = 0;
    fireEvent.scroll(log);
    fireEvent.click(screen.getByText('other'));
    await screen.findByText('First');
    log.scrollTop = 0;
    fireEvent.click(screen.getByText('other'));
    await screen.findByText('Message 19');
    expect(log.scrollTop).toBe(1000);
    vi.mocked(listMessages).mockResolvedValue(few);
  });

  it('keeps the place when older messages load above', async () => {
    const { log, show, scrollTo } = await openLog();
    scrollTo(0);
    await show([...opened, row(9), row(8)]);
    expect(log.scrollTop).toBe(200);
    expect(screen.queryByTestId('inbox-new-messages')).not.toBeInTheDocument();
  });
});
