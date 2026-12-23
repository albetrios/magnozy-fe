import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { messageFixture } from '../../../shared/inbox.fixtures.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { inboxQueryKeys } from '../../../shared/inbox-query-keys.ts';
import { MessageLog } from './MessageLog.tsx';

const can = vi.hoisted(() => ({ value: true }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.value }));
const { listMessages, retryReply } = vi.hoisted(() => ({
  listMessages: vi.fn(),
  retryReply: vi.fn(),
}));
vi.mock('../../../shared/inbox-api.ts', () => ({ listMessages, retryReply }));
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { success: vi.fn(), info: vi.fn(), error: vi.fn() },
}));

/** The log reads these rows, newest first, as the API answers. */
function answerRows(rows: Message[]) {
  listMessages.mockResolvedValue({ rows, next: null, hasMore: false });
}

/** A team reply Meta refused, with its reason. */
function failedReply(reason: string | null, overrides: Partial<Message> = {}): Message {
  return messageFixture({
    id: 'igcm_failed',
    sender_type: 'team_member',
    send_status: 'failed',
    failure_reason: reason,
    text: 'See you at 6',
    ...overrides,
  });
}

/** magnozy-be's refusal of a retry, with its reason. */
function refusal(status: number, reason: string): HttpError {
  return new HttpError('refused', status, '/retry', 'POST', {
    error: { reason, detail: 'Refused.' },
  });
}

describe('MessageLog', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listMessages.mockReset();
    retryReply.mockReset();
    vi.mocked(notify.error).mockClear();
  });

  it('shows messages oldest first', async () => {
    answerRows([
      messageFixture({ id: 'igm_2', text: 'Second', sent_at: '2026-12-12T10:05:00Z' }),
      messageFixture({ id: 'igm_1', text: 'First' }),
    ]);
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    const first = await screen.findByText('First');
    const second = screen.getByText('Second');
    expect(
      first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId('inbox-log')).toBeInTheDocument();
  });

  it('offers a failed reply no Retry while her reply window is closed (#7)', async () => {
    answerRows([failedReply('window_closed')]);
    renderWithProviders(
      <MessageLog conversationId="igc_1" handle="@sunny" windowClosed />,
    );
    expect(await screen.findByTestId('inbox-message-failure')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-retry')).not.toBeInTheDocument();
  });

  it('offers it again once her window is open', async () => {
    answerRows([failedReply('window_closed')]);
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    expect(await screen.findByTestId('inbox-retry')).toBeInTheDocument();
  });

  it('reads the chat again for a picture that would not load, three times at most (fix-inbox-truth-and-handover #3)', async () => {
    let read = 0;
    listMessages.mockImplementation(async () => {
      read += 1;
      const url = `https://files.example/a.jpg?signed=${read}`;
      const photo = messageFixture({ kind: 'image', text: null });
      return {
        rows: [{ ...photo, attachments: [{ type: 'image', url, caption: null }] }],
        next: null,
        hasMore: false,
      };
    });
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    await screen.findByRole('button', { name: 'Photo or video' });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      for (const reads of [2, 3, 4, 4]) {
        const thumb = await screen.findByRole('button', { name: 'Photo or video' });
        fireEvent.error(thumb.querySelector('img') as HTMLImageElement);
        fireEvent.error(thumb.querySelector('video') as HTMLVideoElement);
        await act(() => vi.advanceTimersByTimeAsync(61_000));
        expect(listMessages).toHaveBeenCalledTimes(reads);
      }
    } finally {
      vi.useRealTimers();
    }
  });

  describe('a reply that may already have arrived (#2)', () => {
    it('asks before sending it again: Retry posts nothing until "Send again"', async () => {
      answerRows([failedReply('no_answer')]);
      retryReply.mockResolvedValue(
        messageFixture({
          id: 'igcm_failed',
          sender_type: 'team_member',
          send_status: 'sent',
        }),
      );
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      expect(await screen.findByTestId('inbox-resend-confirm')).toBeInTheDocument();
      expect(
        screen.getByText('@sunny may already have this message'),
      ).toBeInTheDocument();
      expect(screen.getByText('Send it again?')).toBeInTheDocument();
      expect(screen.getByTestId('inbox-resend-confirm-quote')).toHaveTextContent(
        'See you at 6',
      );
      expect(retryReply).not.toHaveBeenCalled();

      fireEvent.click(screen.getByTestId('inbox-resend-confirm-accept'));
      await waitFor(() =>
        expect(retryReply).toHaveBeenCalledWith('igc_1', 'igcm_failed', {
          confirmResend: true,
          idempotencyKey: expect.any(String),
        }),
      );
      await waitFor(() =>
        expect(screen.queryByTestId('inbox-resend-confirm')).not.toBeInTheDocument(),
      );
    });

    it('sends nothing on Cancel', async () => {
      answerRows([failedReply('worker_lost')]);
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      fireEvent.click(await screen.findByTestId('inbox-resend-confirm-cancel'));
      await waitFor(() =>
        expect(screen.queryByTestId('inbox-resend-confirm')).not.toBeInTheDocument(),
      );
      expect(retryReply).not.toHaveBeenCalled();
    });

    it('opens the same confirm, not a toast, when a plain retry is refused as maybe delivered', async () => {
      answerRows([failedReply('try_later')]);
      retryReply.mockRejectedValueOnce(refusal(409, 'instagram_message_maybe_delivered'));
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      expect(await screen.findByTestId('inbox-resend-confirm')).toBeInTheDocument();
      expect(retryReply).toHaveBeenCalledWith('igc_1', 'igcm_failed', {
        confirmResend: false,
        idempotencyKey: expect.any(String),
      });
      expect(notify.error).not.toHaveBeenCalled();
    });

    it('keeps the standard toast for any other refusal', async () => {
      answerRows([failedReply('try_later')]);
      retryReply.mockRejectedValueOnce(refusal(503, 'service_unavailable'));
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      await waitFor(() => expect(notify.error).toHaveBeenCalledTimes(1));
      expect(screen.queryByTestId('inbox-resend-confirm')).not.toBeInTheDocument();
    });

    it('never swaps an open confirm for a late refusal of another reply: it toasts', async () => {
      const older = failedReply('try_later', { id: 'igcm_older', text: 'First try' });
      const newer = failedReply('no_answer', {
        id: 'igcm_newer',
        text: 'Second try',
        sent_at: '2026-12-12T10:05:00Z',
      });
      answerRows([newer, older]);
      const late = Promise.withResolvers<Message>();
      retryReply.mockReturnValueOnce(late.promise);
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      await screen.findByText('Second try');
      const [olderRetry, newerRetry] = screen.getAllByTestId('inbox-retry');
      fireEvent.click(olderRetry as HTMLElement);
      fireEvent.click(newerRetry as HTMLElement);
      expect(await screen.findByTestId('inbox-resend-confirm-quote')).toHaveTextContent(
        'Second try',
      );
      late.reject(refusal(409, 'instagram_message_maybe_delivered'));
      await waitFor(() => expect(notify.error).toHaveBeenCalledTimes(1));
      expect(screen.getByTestId('inbox-resend-confirm-quote')).toHaveTextContent(
        'Second try',
      );
    });

    it('closes on a refusal of "Send again", toasts it and reads the log again', async () => {
      answerRows([failedReply('no_answer')]);
      retryReply.mockRejectedValueOnce(refusal(409, 'instagram_message_not_retryable'));
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      fireEvent.click(await screen.findByTestId('inbox-resend-confirm-accept'));
      await waitFor(() => expect(notify.error).toHaveBeenCalledTimes(1));
      await waitFor(() =>
        expect(screen.queryByTestId('inbox-resend-confirm')).not.toBeInTheDocument(),
      );
      await waitFor(() => expect(listMessages).toHaveBeenCalledTimes(2));
    });

    it('closes once the log reads the reply as sent (a late echo), so "Send again" is never refused', async () => {
      answerRows([failedReply('no_answer')]);
      const { queryClient } = renderWithProviders(
        <MessageLog conversationId="igc_1" handle="@sunny" />,
      );
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      expect(await screen.findByTestId('inbox-resend-confirm')).toBeInTheDocument();

      answerRows([failedReply(null, { send_status: 'sent' })]);
      await act(() => queryClient.invalidateQueries());
      await waitFor(() =>
        expect(screen.queryByTestId('inbox-resend-confirm')).not.toBeInTheDocument(),
      );
      expect(retryReply).not.toHaveBeenCalled();
    });

    it('closes when the log moves to another chat, never quoting one chat under another', async () => {
      /** The page's one log, moved to another chat as Back does (it is not remounted). */
      function TwoChats() {
        const [chat, setChat] = useState({ id: 'igc_1', handle: '@sunny' });
        return (
          <>
            <button
              type="button"
              onClick={() => setChat({ id: 'igc_2', handle: '@moon' })}
            >
              Back
            </button>
            <MessageLog conversationId={chat.id} handle={chat.handle} />
          </>
        );
      }
      answerRows([failedReply('no_answer')]);
      renderWithProviders(<TwoChats />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      expect(await screen.findByTestId('inbox-resend-confirm')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Back'));
      expect(
        screen.queryByText('@moon may already have this message'),
      ).not.toBeInTheDocument();
      await waitFor(() =>
        expect(screen.queryByTestId('inbox-resend-confirm')).not.toBeInTheDocument(),
      );
      expect(retryReply).not.toHaveBeenCalled();
    });

    it('stays open for another try when "Send again" meets a 5xx', async () => {
      answerRows([failedReply('no_answer')]);
      retryReply.mockRejectedValueOnce(refusal(503, 'service_unavailable'));
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      fireEvent.click(await screen.findByTestId('inbox-retry'));
      fireEvent.click(await screen.findByTestId('inbox-resend-confirm-accept'));
      await waitFor(() => expect(notify.error).toHaveBeenCalledTimes(1));
      await waitFor(() =>
        expect(screen.getByTestId('inbox-resend-confirm-accept')).not.toBeDisabled(),
      );
      expect(screen.getByTestId('inbox-resend-confirm')).toBeInTheDocument();
      expect(listMessages).toHaveBeenCalledTimes(1);
    });
  });

  describe('keeping the newest in view (lane 12 #10)', () => {
    /** A test-local `ResizeObserver` the test fires by hand: jsdom lays nothing out. */
    interface Watcher {
      callback: ResizeObserverCallback;
      targets: Element[];
      isDisconnected: boolean;
    }
    const watchers: Watcher[] = [];
    class ControlledResizeObserver {
      private readonly watcher: Watcher;
      constructor(callback: ResizeObserverCallback) {
        this.watcher = { callback, targets: [], isDisconnected: false };
        watchers.push(this.watcher);
      }
      observe(target: Element) {
        this.watcher.targets.push(target);
      }
      unobserve() {}
      disconnect() {
        this.watcher.isDisconnected = true;
      }
    }
    const original = globalThis.ResizeObserver;

    beforeEach(() => {
      watchers.length = 0;
      globalThis.ResizeObserver =
        ControlledResizeObserver as unknown as typeof ResizeObserver;
    });
    afterEach(() => {
      globalThis.ResizeObserver = original;
    });

    /** Something in the log changed size: every live observer is told. */
    const resize = () =>
      act(() => {
        for (const watcher of watchers) {
          if (!watcher.isDisconnected) watcher.callback([], watcher as never);
        }
      });

    /** Gives the log a box: its content's height, its own, and a scroll position it keeps. */
    function laidOut(log: HTMLElement) {
      const box = { scrollHeight: 1_000, clientHeight: 400, scrollTop: 0 };
      Object.defineProperty(log, 'scrollHeight', { get: () => box.scrollHeight });
      Object.defineProperty(log, 'clientHeight', { get: () => box.clientHeight });
      Object.defineProperty(log, 'scrollTop', {
        get: () => box.scrollTop,
        set: (value: number) => {
          box.scrollTop = Math.min(value, box.scrollHeight - box.clientHeight);
        },
      });
      return box;
    }

    /** The reader at the bottom of a 1,000px log in a 400px box, as the log opens. */
    function atTheBottom(log: HTMLElement, box: ReturnType<typeof laidOut>) {
      box.scrollTop = 600;
      fireEvent.scroll(log);
    }

    /** The open log, its messages drawn. */
    async function openLog() {
      answerRows([messageFixture({ id: 'igm_1', text: 'Hello there' })]);
      const view = renderWithProviders(
        <MessageLog conversationId="igc_1" handle="@sunny" />,
      );
      await screen.findByText('Hello there');
      return { view, log: screen.getByTestId('inbox-log') };
    }

    it('follows a resize while the reader is at the bottom', async () => {
      const { log } = await openLog();
      const box = laidOut(log);
      box.scrollTop = 600;
      fireEvent.scroll(log);

      // The contact strip appeared, a picture loaded: the content grew under the reader.
      box.scrollHeight = 1_300;
      resize();
      expect(box.scrollTop).toBe(900);
    });

    it('counts a reader a few pixels short of the bottom as at the bottom', async () => {
      const { log } = await openLog();
      const box = laidOut(log);
      box.scrollTop = 590;
      fireEvent.scroll(log);
      box.scrollHeight = 1_300;
      resize();
      expect(box.scrollTop).toBe(900);
    });

    it('leaves a reader who scrolled up where they are', async () => {
      const { log } = await openLog();
      const box = laidOut(log);
      atTheBottom(log, box);
      box.scrollTop = 120;
      fireEvent.scroll(log);

      box.scrollHeight = 1_300;
      resize();
      expect(box.scrollTop).toBe(120);
    });

    it('keeps following when the content grew in the frame of its own scroll to the bottom', async () => {
      const { log } = await openLog();
      const box = laidOut(log);
      atTheBottom(log, box);

      // The contact strip and the messages arrive together: the content is 32px taller when
      // the scroll event of the log's own pin lands, the reader not having moved.
      box.scrollHeight = 1_032;
      fireEvent.scroll(log);
      resize();
      expect(box.scrollTop).toBe(632);
    });

    it('lets go once the reader scrolls up, even a little past the slack', async () => {
      const { log } = await openLog();
      const box = laidOut(log);
      atTheBottom(log, box);
      box.scrollTop = 500;
      fireEvent.scroll(log);

      box.scrollHeight = 1_300;
      resize();
      expect(box.scrollTop).toBe(500);
    });

    it('keeps a first page that fits in place when older messages load above it', async () => {
      listMessages.mockImplementation((_id: string, after: string | undefined) =>
        Promise.resolve(
          after
            ? {
                rows: [messageFixture({ id: 'igm_old', text: 'An older one' })],
                next: null,
                hasMore: false,
              }
            : {
                rows: [messageFixture({ id: 'igm_1', text: 'Hello there' })],
                next: 'cursor_older',
                hasMore: true,
              },
        ),
      );
      renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
      await screen.findByText('Hello there');
      const log = screen.getByTestId('inbox-log');
      const box = laidOut(log);
      // The first page fits the box: nothing to scroll, the reader counts as at the bottom.
      box.scrollHeight = 400;
      fireEvent.scroll(log);

      fireEvent.click(screen.getByTestId('inbox-load-older'));
      await screen.findByText('An older one');
      box.scrollHeight = 900;
      resize();
      expect(box.scrollTop).toBe(0);
    });

    it('opens another conversation at its newest message, following its resizes', async () => {
      /** The page's one log, moved to another chat as the page does (it is not remounted). */
      function TwoChats() {
        const [conversationId, setConversationId] = useState('igc_1');
        return (
          <>
            <button type="button" onClick={() => setConversationId('igc_2')}>
              Next chat
            </button>
            <MessageLog conversationId={conversationId} handle="@sunny" />
          </>
        );
      }
      answerRows([messageFixture({ id: 'igm_1', text: 'Hello there' })]);
      renderWithProviders(<TwoChats />);
      await screen.findByText('Hello there');
      const box = laidOut(screen.getByTestId('inbox-log'));
      atTheBottom(screen.getByTestId('inbox-log'), box);
      box.scrollTop = 120;
      fireEvent.scroll(screen.getByTestId('inbox-log'));

      fireEvent.click(screen.getByText('Next chat'));
      await waitFor(() =>
        expect(listMessages.mock.calls.some(([id]) => id === 'igc_2')).toBe(true),
      );
      await screen.findByText('Hello there');
      box.scrollHeight = 1_300;
      resize();
      expect(box.scrollTop).toBe(900);
    });

    it('watches the log and what it holds, and lets go when it closes', async () => {
      const { view, log } = await openLog();
      const live = watchers.filter((watcher) => !watcher.isDisconnected);
      expect(live.flatMap((watcher) => watcher.targets)).toEqual([
        log,
        log.firstElementChild,
      ]);
      view.unmount();
      expect(watchers.every((watcher) => watcher.isDisconnected)).toBe(true);
    });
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
    answerRows([
      messageFixture({ id: 'igm_2', text: 'Second', sent_at: '2026-12-12T10:05:00Z' }),
      messageFixture({ id: 'igm_1', text: 'First' }),
    ]);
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
