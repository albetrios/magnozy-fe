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

  it('wraps a long link or word anywhere inside its bubble (#54)', async () => {
    const word = 'a'.repeat(338);
    renderWithProviders(
      <MessageBubble
        message={messageFixture({ text: word })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect((await screen.findByText(word)).className).toContain('wrap-anywhere');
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

  it('marks the newest seen automation message "Seen"', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture({
          sender_type: 'automation',
          automation: { id: 'au_1', name: 'Welcome' },
          seen_at: '2026-12-12T10:01:00Z',
        })}
        isLastSeen
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Seen')).toBeInTheDocument();
  });

  it('says where a button tap happened', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture({
          kind: 'button_tap',
          text: null,
          tap: { source: 'button', title: 'Get the checklist' },
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Tapped a button')).toBeInTheDocument();
    expect(screen.getByText('Get the checklist')).toBeInTheDocument();
  });

  it('quotes the message a reply answers, as Instagram does', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture({
          text: 'Yes please',
          reply_to_message_id: 'igcm_quoted',
        })}
        quoted={messageFixture({
          id: 'igcm_quoted',
          sender_type: 'team_member',
          text: 'Want the guide?',
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Replied to you')).toBeInTheDocument();
    expect(screen.getByText('Want the guide?')).toBeInTheDocument();
  });

  it('says "An earlier message" when the quoted one is not loaded', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture({ text: 'Yes please', reply_to_message_id: 'igcm_old' })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('An earlier message')).toBeInTheDocument();
  });

  it('shows a shared post with its caption', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture({
          kind: 'shared_post',
          text: null,
          attachments: [
            {
              type: 'share',
              url: 'https://cdn.example/post.jpg',
              caption: 'Summer drop',
            },
          ],
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Summer drop')).toBeInTheDocument();
  });

  it('draws the buttons and quick replies the account sent', async () => {
    renderWithProviders(
      <MessageBubble
        message={messageFixture({
          sender_type: 'automation',
          text: 'Pick one',
          sent_content: {
            buttons: [{ title: 'Shop now' }],
            quick_replies: [{ title: 'Later' }],
          },
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Shop now')).toBeInTheDocument();
    expect(screen.getByText('Later')).toBeInTheDocument();
  });
});
