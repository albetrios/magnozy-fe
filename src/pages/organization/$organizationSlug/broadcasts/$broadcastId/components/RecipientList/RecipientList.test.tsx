import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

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

  it.each([
    ['waiting', null, true],
    ['skipped', 'recent_broadcast', false],
    ['failed', 'window_closed', false],
  ] as const)(
    'says "In the queue" only for a waiting row (%s)',
    (status, reason, shows) => {
      render(
        <RecipientList
          recipients={[{ ...replied, replied: false, status, reason, sent_at: null }]}
          emptyLabel="none"
          onOpenChat={vi.fn()}
        />,
      );
      expect(screen.queryByText('In the queue') !== null).toBe(shows);
    },
  );

  it('says when a filter is empty', () => {
    render(<RecipientList recipients={[]} emptyLabel="Nobody" onOpenChat={vi.fn()} />);
    expect(screen.getByText('Nobody')).toBeInTheDocument();
  });
});
