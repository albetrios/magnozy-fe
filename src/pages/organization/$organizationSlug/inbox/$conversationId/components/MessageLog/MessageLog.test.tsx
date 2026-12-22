import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { messageFixture } from '../../../shared/inbox.fixtures.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { MessageLog } from './MessageLog.tsx';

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
});
