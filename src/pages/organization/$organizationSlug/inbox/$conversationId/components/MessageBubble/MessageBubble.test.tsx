import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type * as MediaQuery from '@/shared/hooks/useMediaQuery/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { messageFixture } from '../../../shared/inbox.fixtures.ts';
import type { Message } from '../../../shared/inbox-contracts.ts';
import { MessageBubble } from './MessageBubble.tsx';

// From 768px: on a phone a picture or video opens a sheet (`PhoneMediaView.test.tsx`).
vi.mock('@/shared/hooks/useMediaQuery/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof MediaQuery>()),
  useMediaQuery: () => true,
}));

describe('MessageBubble', () => {
  it('renders the message text', async () => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
        message={failed}
        isLastSeen={false}
        onRetry={onRetry}
        retrying={false}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-retry'));
    expect(onRetry).toHaveBeenCalledWith(failed);
  });

  it.each(['no_answer', 'worker_lost'])(
    'reads "Maybe sent" for a reply that failed with %s, its Retry still offered (#2)',
    async (reason) => {
      const onRetry = vi.fn();
      const failed = messageFixture({
        sender_type: 'team_member',
        send_status: 'failed',
        failure_reason: reason,
      });
      renderWithProviders(
        <MessageBubble
          handle="@sunny"
          isWindowOpen
          message={failed}
          isLastSeen={false}
          onRetry={onRetry}
          retrying={false}
        />,
      );
      expect(await screen.findByText('Maybe sent')).toBeInTheDocument();
      expect(screen.queryByText('Not sent')).not.toBeInTheDocument();
      expect(screen.queryByTestId('inbox-message-failure')).not.toBeInTheDocument();
      fireEvent.click(screen.getByTestId('inbox-retry'));
      expect(onRetry).toHaveBeenCalledWith(failed);
    },
  );

  it('says why a reply was not sent, naming her for a person reason (#7)', async () => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={messageFixture({
          sender_type: 'team_member',
          send_status: 'failed',
          failure_reason: 'person',
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Not sent')).toBeInTheDocument();
    expect(screen.getByTestId('inbox-message-failure')).toHaveTextContent(
      "@sunny can't receive messages from you",
    );
  });

  it.each([
    ['person', false],
    ['bad_text', false],
    ['window_closed', true],
    ['blocked', true],
    ['conversation_owned_elsewhere', true],
    ['access_off', true],
    ['try_later', true],
    ['login_expired', true],
    ['brand_new_reason', true],
  ])('offers Retry for %s only where it can help: %s (#7)', async (reason, offered) => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={messageFixture({
          sender_type: 'team_member',
          send_status: 'failed',
          failure_reason: reason,
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByTestId('inbox-message-failure')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-retry') !== null).toBe(offered);
  });

  it.each(['window_closed', 'try_later'])(
    'offers no Retry for %s while her reply window is closed (magnozy-be checks it)',
    async (reason) => {
      renderWithProviders(
        <MessageBubble
          handle="@sunny"
          isWindowOpen={false}
          message={messageFixture({
            sender_type: 'team_member',
            send_status: 'failed',
            failure_reason: reason,
          })}
          isLastSeen={false}
          onRetry={vi.fn()}
          retrying={false}
        />,
      );
      expect(await screen.findByTestId('inbox-message-failure')).toBeInTheDocument();
      expect(screen.queryByTestId('inbox-retry')).not.toBeInTheDocument();
    },
  );

  it.each([
    ['blocked', 'Instagram is limiting this account for now — try again later'],
    ['conversation_owned_elsewhere', 'Another app is handling this chat on Instagram'],
    ['access_off', 'Turn on Allow access to messages in Instagram, then retry'],
    ['login_expired', 'Reconnect the Instagram account, then retry'],
  ])('words %s in its own line', async (reason, line) => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={messageFixture({
          sender_type: 'team_member',
          send_status: 'failed',
          failure_reason: reason,
        })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByTestId('inbox-message-failure')).toHaveTextContent(line);
  });

  it('shows no reason line, and keeps Retry, for a failure with no reason', async () => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={messageFixture({ sender_type: 'team_member', send_status: 'failed' })}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Not sent')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-message-failure')).not.toBeInTheDocument();
    expect(screen.getByTestId('inbox-retry')).toBeInTheDocument();
  });

  it('shows no retry on a contact message', async () => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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
        handle="@sunny"
        isWindowOpen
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

  it('shows the story she answered as its tall frame, and her photo inline', async () => {
    renderWithProviders(
      <ol>
        <MessageBubble
          handle="@sunny"
          isWindowOpen
          message={messageFixture({
            id: 'igcm_story',
            kind: 'story_reply',
            text: 'Love it',
            attachments: [{ type: 'story_reply', url: 'https://cdn.example/story.jpg' }],
          })}
          isLastSeen={false}
          onRetry={vi.fn()}
          retrying={false}
        />
        <MessageBubble
          handle="@sunny"
          isWindowOpen
          message={messageFixture({
            id: 'igcm_photo',
            kind: 'image',
            text: null,
            attachments: [{ type: 'image', url: 'https://cdn.example/photo.jpg' }],
          })}
          isLastSeen={false}
          onRetry={vi.fn()}
          retrying={false}
        />
      </ol>,
    );
    expect(await screen.findByText('Replied to your story')).toBeInTheDocument();
    const pictures = screen
      .getAllByRole('button', { name: 'Photo or video' })
      .map((thumb) => thumb.querySelector('img')?.getAttribute('src'));
    expect(pictures).toEqual([
      'https://cdn.example/story.jpg',
      'https://cdn.example/photo.jpg',
    ]);
  });

  it.each([
    ['an unsent message', messageFixture({ is_unsent: true }), 'Message removed'],
    [
      'a tap',
      messageFixture({ text: null, tap: { source: 'button', title: 'Shop now' } }),
      'Shop now',
    ],
    [
      'a voice note',
      messageFixture({ text: null, attachments: [{ type: 'audio', url: null }] }),
      'Voice message',
    ],
    [
      'a file',
      messageFixture({ text: null, attachments: [{ type: 'file', url: null }] }),
      'File',
    ],
    [
      'a photo',
      messageFixture({ text: null, attachments: [{ type: 'image', url: null }] }),
      'Photo or video',
    ],
  ])('quotes %s by what it carried', async (_name, quoted, line) => {
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={messageFixture({
          sender_type: 'team_member',
          send_status: 'sent',
          text: 'Here you go',
          reply_to_message_id: 'igcm_quoted',
        })}
        quoted={{ ...quoted, id: 'igcm_quoted' }}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Replied to their message')).toBeInTheDocument();
    expect(screen.getByText(line)).toBeInTheDocument();
  });

  it('marks only the newest reply "Sent"', async () => {
    const reply = messageFixture({ sender_type: 'team_member', send_status: 'sent' });
    const { unmount } = renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={reply}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    await screen.findByText(reply.text ?? '');
    expect(screen.queryByText('Sent')).not.toBeInTheDocument();
    unmount();
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={reply}
        isNewest
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    expect(await screen.findByText('Sent')).toBeInTheDocument();
  });

  it('hearts one of her messages and shows the heart under it', async () => {
    const onReact = vi.fn();
    const message = messageFixture();
    renderWithProviders(
      <MessageBubble
        handle="@sunny"
        isWindowOpen
        message={message}
        loved
        onReact={onReact}
        isLastSeen={false}
        onRetry={vi.fn()}
        retrying={false}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-message-react'));
    expect(onReact).toHaveBeenCalledWith(message, false);
    expect(screen.getByText('❤️')).toBeInTheDocument();
  });

  describe('her reaction (lane 12 #4)', () => {
    /** Renders one message as the log does, with what the team hearted this session. */
    function renderReacted(overrides: Partial<Message>, loved = false) {
      renderWithProviders(
        <MessageBubble
          handle="@sunny"
          isWindowOpen
          message={messageFixture(overrides)}
          loved={loved}
          isLastSeen
          onRetry={vi.fn()}
          retrying={false}
        />,
      );
    }

    it('shows her heart on a text message, saying she reacted', async () => {
      renderReacted({
        sender_type: 'team_member',
        send_status: 'sent',
        reaction: { emoji: '❤️' },
      });
      const badge = await screen.findByTestId('inbox-message-reaction');
      expect(badge.closest('[data-slot="chat-bubble"]')).not.toBeNull();
      expect(screen.getByTestId('inbox-message-reaction-theirs')).toHaveTextContent(
        '@sunny reacted ❤️',
      );
      expect(screen.queryByTestId('inbox-message-reaction-ours')).not.toBeInTheDocument();
    });

    it('keeps room above the first button an automation sent, so her reaction covers none', async () => {
      renderReacted({
        sender_type: 'automation',
        send_status: 'sent',
        text: 'Pick one',
        sent_content: { buttons: [{ title: 'Shop now' }, { title: 'Sizes' }] },
        reaction: { emoji: '😂' },
      });
      const first = await screen.findByText('Shop now');
      expect(first).toHaveClass('mt-2');
      expect(screen.getByText('Sizes')).not.toHaveClass('mt-2');
    });

    it('keeps room above quick replies right under a reacted bubble', async () => {
      renderReacted({
        sender_type: 'automation',
        send_status: 'sent',
        text: 'Pick one',
        sent_content: { quick_replies: [{ title: 'Later' }] },
        reaction: { emoji: '😂' },
      });
      expect((await screen.findByText('Later')).parentElement).toHaveClass('mt-2');
    });

    it('adds no room above the buttons of a message nobody reacted to', async () => {
      renderReacted({
        sender_type: 'automation',
        send_status: 'sent',
        text: 'Pick one',
        sent_content: { buttons: [{ title: 'Shop now' }] },
      });
      expect(await screen.findByText('Shop now')).not.toHaveClass('mt-2');
    });

    it('keeps room under a reacted reply, so the heart never covers "Seen"', async () => {
      renderReacted({
        sender_type: 'team_member',
        send_status: 'sent',
        seen_at: '2026-12-12T10:01:00Z',
        reaction: { emoji: '❤️' },
      });
      const bubble = (await screen.findByTestId('inbox-message-reaction')).closest(
        '[data-slot="chat-bubble"]',
      );
      expect(bubble?.parentElement).toHaveClass('pb-3');
      expect(bubble?.closest('li')).not.toHaveClass('mb-2');
      expect(screen.getByText('Seen')).toBeInTheDocument();
    });

    it('keeps no room under a message nobody reacted to', async () => {
      renderReacted({ sender_type: 'team_member', send_status: 'sent' });
      const bubble = (await screen.findByText('Hello there')).closest(
        '[data-slot="chat-bubble"]',
      );
      expect(bubble?.parentElement).not.toHaveClass('pb-3');
      expect(screen.queryByTestId('inbox-message-reaction')).not.toBeInTheDocument();
    });

    it('shows her heart on a photo with no text', async () => {
      renderReacted({
        sender_type: 'team_member',
        send_status: 'sent',
        kind: 'image',
        text: null,
        attachments: [{ type: 'image', url: 'https://cdn.example/photo.jpg' }],
        reaction: { emoji: '❤️' },
      });
      const badge = await screen.findByTestId('inbox-message-reaction');
      expect(badge.closest('[data-slot="reacted-attachment"]')).not.toBeNull();
      expect(badge).toHaveTextContent('@sunny reacted ❤️');
    });

    it('draws her reaction and the team’s heart side by side, each saying who', async () => {
      renderReacted({ reaction: { emoji: '😂' } }, true);
      expect(
        await screen.findByTestId('inbox-message-reaction-theirs'),
      ).toHaveTextContent('@sunny reacted 😂');
      expect(screen.getByTestId('inbox-message-reaction-ours')).toHaveTextContent(
        'You reacted ❤️',
      );
    });

    it('draws no badge over nothing: a file of a type it cannot show, with no text', async () => {
      renderReacted({
        sender_type: 'team_member',
        send_status: 'sent',
        kind: 'file',
        text: null,
        seen_at: '2026-12-12T10:01:00Z',
        attachments: [{ type: 'fallback', url: 'https://cdn.example/thing' }],
        reaction: { emoji: '❤️' },
      });
      await screen.findByText('Seen');
      expect(screen.queryByTestId('inbox-message-reaction')).not.toBeInTheDocument();
    });

    it('draws no badge on a removed message', async () => {
      renderReacted({ is_unsent: true, reaction: { emoji: '❤️' } });
      await screen.findByText('Message removed');
      expect(screen.queryByTestId('inbox-message-reaction')).not.toBeInTheDocument();
    });
  });

  describe('every file of a message (lane 12 #5)', () => {
    const photo = (name: string) => ({
      type: 'image',
      url: `https://cdn.example/${name}.jpg`,
    });

    /** Renders one of her messages carrying `attachments`. */
    function renderFiles(overrides: Partial<Message>) {
      renderWithProviders(
        <MessageBubble
          handle="@sunny"
          isWindowOpen
          message={messageFixture({ kind: 'image', text: null, ...overrides })}
          isLastSeen={false}
          onRetry={vi.fn()}
          retrying={false}
        />,
      );
    }

    it('draws three photos as three tiles of one labelled grid, each named by its place', async () => {
      renderFiles({ attachments: [photo('one'), photo('two'), photo('three')] });
      const grid = await screen.findByRole('group', { name: 'Photos and videos (3)' });
      expect(grid).toHaveAttribute('data-testid', 'inbox-message-media-grid');
      const tiles = within(grid).getAllByRole('button');
      expect(tiles.map((tile) => tile.getAttribute('aria-label'))).toEqual([
        'Photo or video 1 of 3',
        'Photo or video 2 of 3',
        'Photo or video 3 of 3',
      ]);
      expect(tiles.map((tile) => tile.querySelector('img')?.getAttribute('src'))).toEqual(
        [
          'https://cdn.example/one.jpg',
          'https://cdn.example/two.jpg',
          'https://cdn.example/three.jpg',
        ],
      );
      expect(tiles[0]).toHaveClass('aspect-square');
    });

    it('draws one photo as the single photo, as before', async () => {
      renderFiles({ attachments: [photo('one')] });
      const thumb = await screen.findByRole('button', { name: 'Photo or video' });
      expect(thumb).toHaveClass('aspect-4/3');
      expect(screen.queryByTestId('inbox-message-media-grid')).not.toBeInTheDocument();
    });

    it('draws a photo and a file as the photo and a file tile', async () => {
      renderFiles({
        attachments: [
          photo('one'),
          { type: 'file', url: 'https://cdn.example/menu.pdf' },
        ],
      });
      expect(await screen.findByRole('button', { name: 'Photo or video' })).toHaveClass(
        'aspect-4/3',
      );
      expect(screen.getByText('File')).toBeInTheDocument();
      expect(screen.queryByTestId('inbox-message-media-grid')).not.toBeInTheDocument();
    });

    it('draws two photos and a voice message as the grid and a voice tile', async () => {
      renderFiles({
        attachments: [
          photo('one'),
          { type: 'audio', url: 'https://cdn.example/voice.m4a' },
          photo('two'),
        ],
      });
      const grid = await screen.findByTestId('inbox-message-media-grid');
      expect(within(grid).getAllByRole('button')).toHaveLength(2);
      expect(screen.getByText('Voice message')).toBeInTheDocument();
    });

    it.each([4, 6])('draws %i photos as that many tiles, two to a row', async (count) => {
      renderFiles({
        attachments: Array.from({ length: count }, (_, index) => photo(`photo-${index}`)),
      });
      const grid = await screen.findByTestId('inbox-message-media-grid');
      expect(grid).toHaveClass('grid-cols-2');
      const tiles = within(grid).getAllByRole('button');
      expect(tiles).toHaveLength(count);
      expect(tiles.at(-1)).toHaveAttribute(
        'aria-label',
        `Photo or video ${count} of ${count}`,
      );
    });

    it('plays a video tile in the grid on a tap, and pauses it on the next', async () => {
      renderFiles({
        attachments: [
          photo('one'),
          { type: 'video', url: 'https://cdn.example/clip.mp4' },
        ],
      });
      const video = await screen.findByRole('button', { name: 'Photo or video 2 of 2' });
      expect(video.querySelector('video')).not.toBeNull();
      expect(video).toHaveAttribute('aria-pressed', 'false');
      fireEvent.click(video);
      expect(video).toHaveAttribute('aria-pressed', 'true');
      fireEvent.click(video);
      expect(video).toHaveAttribute('aria-pressed', 'false');
    });

    it('draws a link Meta no longer serves as a plain tile beside the working ones', async () => {
      renderFiles({
        attachments: [photo('one'), { type: 'image', url: null }, photo('three')],
      });
      const grid = await screen.findByTestId('inbox-message-media-grid');
      expect(within(grid).getAllByRole('button')).toHaveLength(2);
      expect(within(grid).getByText('Photo or video')).toHaveClass('aspect-square');
    });

    it('draws the story she answered, then the photo she sent with her reply', async () => {
      // magnozy-be stores the story first (type `story_reply`), her own files after it.
      renderFiles({
        kind: 'story_reply',
        attachments: [
          { type: 'story_reply', url: 'https://cdn.example/story.jpg', caption: null },
          photo('hers'),
        ],
      });
      const frames = await screen.findAllByRole('button', { name: 'Photo or video' });
      expect(
        frames.map((frame) => frame.querySelector('img')?.getAttribute('src')),
      ).toEqual(['https://cdn.example/story.jpg', 'https://cdn.example/hers.jpg']);
      expect(frames[0]).toHaveClass('aspect-9/16');
      expect(frames[1]).toHaveClass('aspect-4/3');
      expect(screen.queryByTestId('inbox-message-media-grid')).not.toBeInTheDocument();
    });

    it('draws the photos she sent with a story reply as a grid under the story', async () => {
      renderFiles({
        kind: 'story_reply',
        attachments: [
          { type: 'story_reply', url: 'https://cdn.example/story.jpg', caption: null },
          photo('one'),
          photo('two'),
        ],
        reaction: { emoji: '❤️' },
      });
      const grid = await screen.findByRole('group', { name: 'Photos and videos (2)' });
      const story = screen.getByRole('button', { name: 'Photo or video' });
      expect(
        story.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      // Her reaction still hangs on what is drawn, story and files together.
      const wrapper = screen
        .getByTestId('inbox-message-reaction')
        .closest('[data-slot="reacted-attachment"]');
      expect(wrapper).toContainElement(grid);
      expect(wrapper).toContainElement(story);
    });

    it('draws her photo as her own file, no story frame, when no story is stored', async () => {
      // Her story link was unusable, or the reply was stored before the story was kept first:
      // her own files only, the first of them hers.
      renderFiles({
        kind: 'story_reply',
        attachments: [photo('hers')],
        reaction: { emoji: '❤️' },
      });
      const photoThumb = await screen.findByRole('button', { name: 'Photo or video' });
      expect(photoThumb.querySelector('img')).toHaveAttribute(
        'src',
        'https://cdn.example/hers.jpg',
      );
      expect(photoThumb).toHaveClass('aspect-4/3');
      expect(photoThumb).not.toHaveClass('aspect-9/16');
      expect(
        screen
          .getByTestId('inbox-message-reaction')
          .closest('[data-slot="reacted-attachment"]'),
      ).toContainElement(photoThumb);
    });

    it('draws every photo she sent with a story reply that has no story stored', async () => {
      renderFiles({ kind: 'story_reply', attachments: [photo('one'), photo('two')] });
      const grid = await screen.findByRole('group', { name: 'Photos and videos (2)' });
      expect(within(grid).getAllByRole('button')).toHaveLength(2);
    });

    it('keeps a story mention to its one frame', async () => {
      renderFiles({
        kind: 'story_mention',
        attachments: [{ type: 'story_mention', url: 'https://cdn.example/story.jpg' }],
      });
      expect(
        await screen.findAllByRole('button', { name: 'Photo or video' }),
      ).toHaveLength(1);
    });

    it('hangs her reaction on the grid', async () => {
      renderFiles({
        attachments: [photo('one'), photo('two')],
        reaction: { emoji: '❤️' },
      });
      const badge = await screen.findByTestId('inbox-message-reaction');
      const wrapper = badge.closest('[data-slot="reacted-attachment"]');
      expect(wrapper).not.toBeNull();
      expect(
        wrapper && within(wrapper as HTMLElement).getByTestId('inbox-message-media-grid'),
      ).toBeInTheDocument();
    });
  });
});
