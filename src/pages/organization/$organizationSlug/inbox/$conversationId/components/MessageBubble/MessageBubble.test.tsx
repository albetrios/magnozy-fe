import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { messageFixture } from '../../../shared/inbox.fixtures.ts';
import { MessageBubble } from './MessageBubble.tsx';

describe('MessageBubble', () => {
  it('renders the message text', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture()}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Hello there')).toBeInTheDocument();
  });

  it('offers retry on a failed team reply', async () => {
    const onRetry = vi.fn();
    const failed = messageFixture({ sender_type: 'team_member', send_status: 'failed' });
    renderWithProviders(
      <MessageBubble
        message={failed}
        isLastSeen={false}
        onRetry={onRetry}
        retrying={false}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-retry'));
    expect(onRetry).toHaveBeenCalledWith(failed);
  });

  it('shows no retry on a contact message', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture()}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    await screen.findByText('Hello there');
    expect(screen.queryByTestId('inbox-retry')).not.toBeInTheDocument();
  });
});
