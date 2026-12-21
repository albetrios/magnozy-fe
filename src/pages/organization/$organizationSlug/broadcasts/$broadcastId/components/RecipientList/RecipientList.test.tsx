import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Recipient } from '../../../shared/broadcast-recipients.ts';
import { RecipientList } from './RecipientList.tsx';

const replied: Recipient = {
  id: 'r1',
  contact_id: 'ct_1',
  username: 'sunny',
  full_name: null,
  profile_picture_url: null,
  status: 'sent',
  reason: null,
  replied: true,
  tapped: false,
  sent_at: '2026-12-10T10:00:00.000Z',
  conversation_id: 'conv_1',
};

describe('RecipientList', () => {
  it('opens the chat of someone who replied', () => {
    const onOpenChat = vi.fn();
    render(
      <RecipientList recipients={[replied]} emptyLabel="none" onOpenChat={onOpenChat} />,
    );
    fireEvent.click(screen.getByTestId('broadcast-report-chat-r1'));
    expect(onOpenChat).toHaveBeenCalledWith(replied);
  });

  it('offers Open chat to someone who replied even before the conversation id arrives', () => {
    render(
      <RecipientList
        recipients={[{ ...replied, conversation_id: null }]}
        emptyLabel="none"
        onOpenChat={vi.fn()}
      />,
    );
    expect(screen.getByTestId('broadcast-report-chat-r1')).toBeInTheDocument();
  });

  describe('the time next to the chip', () => {
    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['Date'] });
      vi.setSystemTime(new Date('2026-12-12T10:00:00.000Z'));
    });
    afterEach(() => {
      vi.useRealTimers();
    });

    function renderRow(overrides: Partial<Recipient>) {
      render(
        <RecipientList
          recipients={[{ ...replied, replied: false, ...overrides }]}
          emptyLabel="none"
          onOpenChat={vi.fn()}
        />,
      );
      return screen.getByRole('listitem');
    }

    it('says "In the queue" for a waiting row', () => {
      expect(renderRow({ status: 'waiting', sent_at: null })).toHaveTextContent(
        'In the queue',
      );
    });

    it.each([
      ['skipped', 'recent_broadcast'],
      ['failed', 'window_closed'],
    ] as const)('shows no time on a %s row, even with a sent_at', (status, reason) => {
      const row = renderRow({ status, reason, sent_at: '2026-12-10T10:00:00.000Z' });
      expect(row).not.toHaveTextContent('In the queue');
      expect(row).not.toHaveTextContent('ago');
    });

    it('keeps the time a sent row went out', () => {
      expect(renderRow({ status: 'sent' })).toHaveTextContent('2d ago');
    });
  });

  it('says when a filter is empty', () => {
    render(<RecipientList recipients={[]} emptyLabel="Nobody" onOpenChat={vi.fn()} />);
    expect(screen.getByText('Nobody')).toBeInTheDocument();
  });
});
