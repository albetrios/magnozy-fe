import { useQuery } from '@tanstack/react-query';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture, messageFixture } from '../../../shared/inbox.fixtures.ts';
import { inboxQueryKeys } from '../../../shared/inbox-query-keys.ts';
import { Composer } from './Composer.tsx';
import { AD_REPLY_WINDOW_MS, STANDARD_REPLY_WINDOW_MS } from './reply-window.ts';

const can = vi.hoisted(() => ({ value: true }));

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.value }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [] }),
}));
const notifyError = vi.hoisted(() => vi.fn());
const notifyInfo = vi.hoisted(() => vi.fn());
vi.mock('@/shared/notify/index.ts', () => ({
  notify: { error: notifyError, info: notifyInfo, success: vi.fn() },
}));
vi.mock('../../../shared/inbox-api.ts', () => ({
  sendReply: vi.fn(),
  sendAttachment: vi.fn(),
}));

const { sendAttachment, sendReply } = await import('../../../shared/inbox-api.ts');

/** Picks `file` in one of the attach menu's hidden pickers. */
function pickFile(testId: string, file: File) {
  fireEvent.change(screen.getByTestId(testId), { target: { files: [file] } });
}

/** A conversation whose reply window is open, with no closing time. */
const openConversation = () =>
  conversationFixture({ window: { is_open: true, ends_at: null } });

/** Renders a writer's composer on an open conversation and types `text` in the reply. */
async function typeReply(text: string) {
  can.value = true;
  renderWithProviders(<Composer now={new Date()} conversation={openConversation()} />);
  const field = await screen.findByTestId('inbox-composer');
  fireEvent.change(field, { target: { value: text } });
  return field;
}

describe('Composer', () => {
  describe('the reply-window line (Round 2 #21)', () => {
    // 07:21:57Z — 12:51 pm on 19 Dec in the organization's zone (Asia/Kolkata).
    const NOW = Date.parse('2026-12-19T07:21:57Z');
    const iso = (ms: number) => new Date(ms).toISOString();
    afterEach(() => {
      vi.useRealTimers();
    });

    function renderLine(
      endsAt: number,
      lastAt: number,
      {
        lastFrom = 'contact',
        kind,
      }: {
        lastFrom?: 'contact' | 'team_member';
        kind?: 'standard' | 'ad';
      } = {},
    ) {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(NOW);
      can.value = true;
      renderWithProviders(
        <Composer
          now={new Date()}
          conversation={conversationFixture({
            last_message: {
              sender_type: lastFrom,
              kind: 'text',
              preview: 'hi',
              at: iso(lastAt),
            },
            window: { is_open: true, ends_at: iso(endsAt), kind },
          })}
        />,
      );
    }

    it('names the ad window and its close date for a chat from an ad', async () => {
      renderLine(NOW + AD_REPLY_WINDOW_MS, NOW);
      const line = await screen.findByText(/left · closes/);
      expect(line).toHaveTextContent('167h 45m left');
      expect(line).toHaveTextContent(/closes (Dec 26|26 Dec)/);
      expect(line).toHaveTextContent('7 days from their message from your ad (Just now)');
      expect(line).not.toHaveTextContent('tomorrow');
    });

    it("takes a normal chat's ago from her last message, not from the end less 24 h", async () => {
      const sent = NOW - 60_000;
      renderLine(sent + STANDARD_REPLY_WINDOW_MS, sent);
      const line = await screen.findByText(/left · closes/);
      expect(line).toHaveTextContent('closes tomorrow');
      expect(line).toHaveTextContent('24h from their last message (1m ago)');
    });

    it('names the ad window in its last day after our reply when the server says so (C5)', async () => {
      // Her message from the ad 6.5 days ago, our reply the last: only `window.kind` can tell.
      const adMessage = NOW - 6.5 * 24 * 60 * 60_000;
      renderLine(adMessage + AD_REPLY_WINDOW_MS, NOW - 60_000, {
        lastFrom: 'team_member',
        kind: 'ad',
      });
      const line = await screen.findByText(/7 days from their message from your ad/);
      expect(line).toHaveTextContent('11h 45m left');
      expect(line).not.toHaveTextContent('24h from their last message');
    });
  });

  it('renders the reply field and send button for a writer', async () => {
    can.value = true;
    renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    expect(await screen.findByTestId('inbox-composer')).toBeInTheDocument();
    expect(screen.getByTestId('inbox-send')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Attach a photo or file' }),
    ).toBeInTheDocument();
  });

  it('caps the field height (D37)', async () => {
    can.value = true;
    renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    expect((await screen.findByTestId('inbox-composer')).className).toContain('max-h-35');
  });

  it('wraps a long link or word inside the field, never widening it (#54)', async () => {
    can.value = true;
    renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    const field = await screen.findByTestId('inbox-composer');
    expect(field.className).toContain('wrap-anywhere');
    expect(field.className).toContain('min-w-0');
  });

  it('counts bytes, not characters — no maxLength on the field (#55)', async () => {
    const field = await typeReply('a'.repeat(1001));
    expect(field).not.toHaveAttribute('maxlength');
    expect(field).toHaveValue('a'.repeat(1001));
  });

  it('stays quiet while more than 100 bytes are left', async () => {
    await typeReply('a'.repeat(899));
    expect(screen.getByTestId('inbox-composer-room-left')).toBeEmptyDOMElement();
  });

  it('shows the room left once 100 or fewer bytes remain', async () => {
    const field = await typeReply('a'.repeat(950));
    const roomLeft = screen.getByTestId('inbox-composer-room-left');
    expect(roomLeft).toHaveTextContent('50 left');
    expect(roomLeft).toHaveAttribute('data-tone', 'near');
    expect(field).toHaveAttribute('aria-describedby', roomLeft.id);
    expect(screen.getByTestId('inbox-send')).not.toHaveAttribute('aria-disabled');
  });

  // Near the limit every keystroke changes the count: a live visible line would queue one
  // announcement per key. The field points at the visible line; a hidden polite twin says
  // the count once typing pauses for a second.
  it('says the room left once typing pauses, never per keystroke', async () => {
    const field = await typeReply('');
    const roomLeft = screen.getByTestId('inbox-composer-room-left');
    const live = screen.getByTestId('inbox-composer-room-left-live');
    expect(roomLeft).not.toHaveAttribute('aria-live');
    expect(field).toHaveAttribute('aria-describedby', roomLeft.id);
    expect(live).toHaveAttribute('aria-live', 'polite');
    expect(live).toHaveClass('sr-only');

    vi.useFakeTimers();
    try {
      fireEvent.change(field, { target: { value: 'a'.repeat(950) } });
      expect(roomLeft).toHaveTextContent('50 left');
      act(() => vi.advanceTimersByTime(999));
      expect(live).toBeEmptyDOMElement();
      act(() => vi.advanceTimersByTime(1));
      expect(live).toHaveTextContent('50 left');

      fireEvent.change(field, { target: { value: 'a'.repeat(951) } });
      fireEvent.change(field, { target: { value: 'a'.repeat(952) } });
      expect(roomLeft).toHaveTextContent('48 left');
      act(() => vi.advanceTimersByTime(999));
      expect(live).toHaveTextContent('50 left');
      act(() => vi.advanceTimersByTime(1));
      expect(live).toHaveTextContent('48 left');
    } finally {
      vi.useRealTimers();
    }
  });

  it('counts a Gujarati letter as three — 330 of them leave 10', async () => {
    await typeReply('ક'.repeat(330));
    const roomLeft = screen.getByTestId('inbox-composer-room-left');
    expect(roomLeft).toHaveTextContent('10 left');
    expect(roomLeft).toHaveAttribute('data-tone', 'low');
  });

  it('holds Send back over the limit with "too long" — 338 × ક', async () => {
    vi.mocked(sendReply).mockReset();
    notifyInfo.mockReset();
    const field = await typeReply('ક'.repeat(338));
    expect(screen.getByTestId('inbox-composer-room-left')).toHaveTextContent(
      'Too long — shorten it to send',
    );
    expect(field).toHaveAttribute('aria-invalid', 'true');
    const send = screen.getByTestId('inbox-send');
    expect(send).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(send);
    await waitFor(() =>
      expect(notifyInfo).toHaveBeenCalledWith('Too long — shorten it to send'),
    );
    notifyInfo.mockReset();
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() =>
      expect(notifyInfo).toHaveBeenCalledWith('Too long — shorten it to send'),
    );
    expect(sendReply).not.toHaveBeenCalled();
  });

  it('sends a reply that fits — 333 × ક (999 bytes)', async () => {
    vi.mocked(sendReply).mockReset();
    vi.mocked(sendReply).mockResolvedValue(
      messageFixture({ sender_type: 'team_member', send_status: 'sent' }),
    );
    const field = await typeReply('ક'.repeat(333));
    expect(screen.getByTestId('inbox-send')).not.toHaveAttribute('aria-disabled');
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() =>
      expect(sendReply).toHaveBeenCalledWith(
        'igc_1',
        'ક'.repeat(333),
        expect.any(String),
      ),
    );
  });

  it('clears the field the moment Send is pressed, before the server answers', async () => {
    vi.mocked(sendReply).mockReset();
    // Not answered yet: the field must not wait for it.
    const answer = Promise.withResolvers<Awaited<ReturnType<typeof sendReply>>>();
    vi.mocked(sendReply).mockReturnValue(answer.promise);
    const field = await typeReply('On my way');
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() => expect(field).toHaveValue(''));
    expect(sendReply).toHaveBeenCalledWith('igc_1', 'On my way', expect.any(String));
    // The chat's line outlives the composer: leave it free for the next test.
    await act(async () => answer.reject(new Error('refused')));
  });

  it('puts the text back when the send is refused', async () => {
    vi.mocked(sendReply).mockReset();
    vi.mocked(sendReply).mockRejectedValue(new Error('refused'));
    const field = await typeReply('On my way');
    fireEvent.keyDown(field, { key: 'Enter' });
    await waitFor(() => expect(field).toHaveValue('On my way'));
  });

  describe('every refused reply comes back (lane 12 #3)', () => {
    type Answer = Awaited<ReturnType<typeof sendReply>>;

    /** Types `text` in the open composer and presses Enter. */
    function sendText(text: string) {
      const field = screen.getByTestId('inbox-composer');
      fireEvent.change(field, { target: { value: text } });
      fireEvent.keyDown(field, { key: 'Enter' });
    }

    it('puts both texts back, in the order typed, when two sends in a row are refused', async () => {
      const first = Promise.withResolvers<Answer>();
      const second = Promise.withResolvers<Answer>();
      vi.mocked(sendReply).mockReset();
      vi.mocked(sendReply)
        .mockReturnValueOnce(first.promise)
        .mockReturnValueOnce(second.promise);
      const field = await typeReply('');
      sendText('Typed first');
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      sendText('Typed second');
      await waitFor(() => expect(field).toHaveValue(''));

      // One send at a time (Round 3 bug 12): the second goes once the first is answered, and
      // its refusal joins the first text untouched, in typed order.
      await act(async () => first.reject(new Error('refused')));
      await waitFor(() => expect(field).toHaveValue('Typed first'));
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(2));
      await act(async () => second.reject(new Error('refused')));
      await waitFor(() => expect(field).toHaveValue('Typed first\n\nTyped second'));
    });

    it('never overwrites what the member typed since: the text waits for an empty box', async () => {
      const answer = Promise.withResolvers<Answer>();
      vi.mocked(sendReply).mockReset();
      vi.mocked(sendReply).mockReturnValueOnce(answer.promise);
      const field = await typeReply('');
      sendText('Refused text');
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      fireEvent.change(field, { target: { value: 'A new draft' } });

      await act(async () => answer.reject(new Error('refused')));
      expect(field).toHaveValue('A new draft');

      fireEvent.change(field, { target: { value: '' } });
      await waitFor(() => expect(field).toHaveValue('Refused text'));
    });

    it('treats a box that only looks empty as empty: a line break gives way at once', async () => {
      const answer = Promise.withResolvers<Answer>();
      vi.mocked(sendReply).mockReset();
      vi.mocked(sendReply).mockReturnValueOnce(answer.promise);
      const field = await typeReply('');
      sendText('Refused text');
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      // Shift+Enter leaves a line break: nothing a reader sees.
      fireEvent.change(field, { target: { value: '\n' } });

      await act(async () => answer.reject(new Error('refused')));
      await waitFor(() => expect(field).toHaveValue('Refused text'));
    });

    it('brings the waiting texts back when a typed draft is cleared down to a line break', async () => {
      const answer = Promise.withResolvers<Answer>();
      vi.mocked(sendReply).mockReset();
      vi.mocked(sendReply).mockReturnValueOnce(answer.promise);
      const field = await typeReply('');
      sendText('Refused text');
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      fireEvent.change(field, { target: { value: 'A new draft' } });
      await act(async () => answer.reject(new Error('refused')));
      expect(field).toHaveValue('A new draft');

      fireEvent.change(field, { target: { value: ' \n' } });
      await waitFor(() => expect(field).toHaveValue('Refused text'));
    });

    it('puts three refused texts back, in the order typed', async () => {
      const answers = [
        Promise.withResolvers<Answer>(),
        Promise.withResolvers<Answer>(),
        Promise.withResolvers<Answer>(),
      ] as const;
      vi.mocked(sendReply).mockReset();
      for (const answer of answers)
        vi.mocked(sendReply).mockReturnValueOnce(answer.promise);
      const field = await typeReply('');
      for (const text of ['One', 'Two', 'Three']) {
        sendText(text);
        await waitFor(() => expect(field).toHaveValue(''));
      }

      for (const [index, answer] of answers.entries()) {
        await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(index + 1));
        await act(async () => answer.reject(new Error('refused')));
      }
      await waitFor(() => expect(field).toHaveValue('One\n\nTwo\n\nThree'));
    });

    it('shows refused texts whole even over the limit, Send held until shortened (D17)', async () => {
      const first = Promise.withResolvers<Answer>();
      const second = Promise.withResolvers<Answer>();
      vi.mocked(sendReply).mockReset();
      vi.mocked(sendReply)
        .mockReturnValueOnce(first.promise)
        .mockReturnValueOnce(second.promise);
      const field = await typeReply('');
      // 600 bytes each: either one fits the 1,000, the two together do not.
      const longFirst = 'a'.repeat(600);
      const longSecond = 'b'.repeat(600);
      sendText(longFirst);
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      sendText(longSecond);
      await waitFor(() => expect(field).toHaveValue(''));

      await act(async () => first.reject(new Error('refused')));
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(2));
      await act(async () => second.reject(new Error('refused')));
      await waitFor(() => expect(field).toHaveValue(`${longFirst}\n\n${longSecond}`));
      expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(screen.getByTestId('inbox-send')).toHaveAttribute('aria-disabled', 'true');
      expect(screen.getByTestId('inbox-composer-room-left')).toHaveTextContent(
        'Too long — shorten it to send',
      );
    });
  });

  describe('a reply refused after another chat opened (#59)', () => {
    /** Two chats on one page: the composer is keyed by its chat, as ConversationPage does. */
    function TwoChats() {
      const [id, setId] = useState('igc_one');
      return (
        <>
          <button
            type="button"
            onClick={() =>
              setId((current) => (current === 'igc_one' ? 'igc_two' : 'igc_one'))
            }
          >
            Other chat
          </button>
          <Composer
            now={new Date()}
            key={id}
            conversation={conversationFixture({
              id,
              window: { is_open: true, ends_at: null },
            })}
          />
        </>
      );
    }

    it('puts the text back in its own chat, never in the other', async () => {
      can.value = true;
      const answer = Promise.withResolvers<Awaited<ReturnType<typeof sendReply>>>();
      vi.mocked(sendReply).mockReset();
      vi.mocked(sendReply).mockReturnValue(answer.promise);
      renderWithProviders(<TwoChats />);
      fireEvent.change(await screen.findByTestId('inbox-composer'), {
        target: { value: 'A long reply for chat one' },
      });
      fireEvent.keyDown(screen.getByTestId('inbox-composer'), { key: 'Enter' });
      await waitFor(() => expect(sendReply).toHaveBeenCalledTimes(1));
      expect(screen.getByTestId('inbox-composer')).toHaveValue('');

      // Chat two opens before the answer; then chat one's send is refused.
      fireEvent.click(screen.getByRole('button', { name: 'Other chat' }));
      await act(async () => answer.reject(new Error('refused')));
      expect(screen.getByTestId('inbox-composer')).toHaveValue('');

      fireEvent.click(screen.getByRole('button', { name: 'Other chat' }));
      await waitFor(() =>
        expect(screen.getByTestId('inbox-composer')).toHaveValue(
          'A long reply for chat one',
        ),
      );
    });
  });

  it('reads an invisible-only reply as empty (D9)', async () => {
    vi.mocked(sendReply).mockReset();
    notifyInfo.mockReset();
    await typeReply('\u200B\u200B');
    const send = screen.getByTestId('inbox-send');
    expect(send).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(send);
    await waitFor(() => expect(notifyInfo).toHaveBeenCalledWith('Write a message first'));
    expect(sendReply).not.toHaveBeenCalled();
  });

  // 400 zero-width spaces are 1,200 bytes, yet still blank: Send says "write a message
  // first", so the room line must not say "too long" beside it.
  it('reads a long invisible-only reply as empty, never as too long', async () => {
    vi.mocked(sendReply).mockReset();
    notifyInfo.mockReset();
    const field = await typeReply('\u200B'.repeat(400));
    expect(screen.getByTestId('inbox-composer-room-left')).toBeEmptyDOMElement();
    expect(field).not.toHaveAttribute('aria-invalid');
    const send = screen.getByTestId('inbox-send');
    expect(send).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(send);
    await waitFor(() => expect(notifyInfo).toHaveBeenCalledWith('Write a message first'));
    expect(sendReply).not.toHaveBeenCalled();
  });

  it('shows a read-only note to a viewer', async () => {
    can.value = false;
    const { container } = renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    await waitFor(() =>
      expect(container.querySelector('[data-slot="composer"]')).toBeInTheDocument(),
    );
    expect(screen.queryByTestId('inbox-composer')).not.toBeInTheDocument();
  });

  it('offers only what Instagram takes in each picker', async () => {
    can.value = true;
    renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    await screen.findByTestId('inbox-composer');
    expect(screen.getByTestId('inbox-attach-media-input')).toHaveAttribute(
      'accept',
      'image/png,image/jpeg',
    );
    expect(screen.getByTestId('inbox-attach-file-input').getAttribute('accept')).toBe(
      'audio/aac,audio/mp4,audio/x-m4a,audio/wav,application/pdf',
    );
  });

  it('uploads and sends a picked photo', async () => {
    can.value = true;
    vi.mocked(sendAttachment).mockReset();
    vi.mocked(sendAttachment).mockResolvedValue(
      {} as Awaited<ReturnType<typeof sendAttachment>>,
    );
    const conversation = conversationFixture();
    renderWithProviders(<Composer now={new Date()} conversation={conversation} />);
    await screen.findByTestId('inbox-composer');
    const photo = new File(['bytes'], 'photo.jpg', { type: 'image/jpeg' });
    pickFile('inbox-attach-media-input', photo);
    await waitFor(() =>
      expect(sendAttachment).toHaveBeenCalledWith(
        expect.objectContaining({
          conversationId: conversation.id,
          file: photo,
          idempotencyKey: expect.any(String),
        }),
      ),
    );
  });

  it('says a type Instagram refuses, and sends nothing', async () => {
    can.value = true;
    vi.mocked(sendAttachment).mockReset();
    notifyError.mockReset();
    renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    await screen.findByTestId('inbox-composer');
    pickFile(
      'inbox-attach-media-input',
      new File(['bytes'], 'sticker.webp', { type: 'image/webp' }),
    );
    expect(notifyError).toHaveBeenCalledWith(
      'Instagram takes PNG or JPEG photos, voice notes (AAC, M4A, WAV) and PDFs.',
    );
    expect(sendAttachment).not.toHaveBeenCalled();
  });

  it('says a picture over its 8 MB cap is too big', async () => {
    can.value = true;
    vi.mocked(sendAttachment).mockReset();
    notifyError.mockReset();
    renderWithProviders(
      <Composer now={new Date()} conversation={conversationFixture()} />,
    );
    await screen.findByTestId('inbox-composer');
    const big = new File(['bytes'], 'big.png', { type: 'image/png' });
    Object.defineProperty(big, 'size', { value: 8 * 1024 * 1024 + 1 });
    pickFile('inbox-attach-media-input', big);
    expect(notifyError).toHaveBeenCalledWith(
      'That file is too big — the limit for it is 8 MB.',
    );
    expect(sendAttachment).not.toHaveBeenCalled();
  });

  it('brings what was typed back when the chat is read again under a changed role', async () => {
    can.value = true;
    const conversation = openConversation();
    const Chat = () => {
      const chat = useQuery({
        queryKey: inboxQueryKeys.conversation(null, conversation.id),
        queryFn: async () => {
          await new Promise((resolve) => setTimeout(resolve, 20));
          return conversation;
        },
      });
      return chat.data ? <Composer now={new Date()} conversation={chat.data} /> : null;
    };
    const { queryClient } = renderWithProviders(<Chat />);
    const field = await screen.findByTestId('inbox-composer');
    fireEvent.change(field, { target: { value: 'Half a thou' } });
    await act(async () => {
      await queryClient.resetQueries();
    });
    await waitFor(() => expect(screen.getByTestId('inbox-composer')).not.toBe(field));
    expect(screen.getByTestId('inbox-composer')).toHaveValue('Half a thou');
  });
});
