import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { toggleActionOf } from '../../automations.model.ts';
import type { PickableMedia } from '../../shared/account-media.ts';
import type { AutomationRow as Row } from '../../shared/automation-contracts.ts';
import { AutomationRow } from './AutomationRow.tsx';

const row: Row = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 642,
  tappedPercent: 51,
  followersCount: 0,
  messagesCount: 0,
  keywords: [],
  firstMessage: null,
  firstButtonTitle: null,
  messageCount: 0,
  postId: null,
  lastTriggeredAt: null,
  updatedAt: '2026-12-01T00:00:00Z',
  createdAt: '2026-12-01T00:00:00Z',
};

const NOW = Date.parse('2026-12-23T12:00:00Z');
/** The account is not paused; `now` is a fixed moment. */
const OPEN = { accountPaused: false, now: NOW };

const post: PickableMedia = {
  id: '17890001',
  kind: 'reel',
  picture: 'https://cdn.example/p.jpg',
  caption: null,
  videoUrl: 'https://cdn.example/p.mp4',
  permalink: 'https://www.instagram.com/reel/abc/',
  publishedAt: null,
  likes: null,
  comments: null,
  isVideo: true,
  isLinkExpired: false,
};

const handlers = () => ({
  onOpen: vi.fn(),
  onToggle: vi.fn(),
  onDuplicate: vi.fn(),
  onDelete: vi.fn(),
});

describe('AutomationRow', () => {
  it('maps the status to its live action', () => {
    expect(toggleActionOf({ status: 'live' })).toBe('pause');
    expect(toggleActionOf({ status: 'paused' })).toBe('resume');
    expect(toggleActionOf({ status: 'draft' })).toBe('goLive');
  });

  it('opens the builder from the row button', async () => {
    const on = handlers();
    renderWithProviders(
      <AutomationRow context={OPEN} row={row} index={0} swipe={false} {...on} />,
    );
    // The row also carries "More actions for Send the guide" — name the open button exactly.
    fireEvent.click(
      await screen.findByRole('button', { name: /^edit automation: send the guide$/i }),
    );
    expect(on.onOpen).toHaveBeenCalled();
    expect(
      screen.getByRole('button', { name: /^more actions for send the guide$/i }),
    ).toBeInTheDocument();
  });

  it('shows the followers the row says it gained', async () => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, followersCount: 19 }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('+19')).toBeInTheDocument();
  });

  it('says why a live row does not answer, in place of Live (AU-L2, AU-S1)', async () => {
    const ended = { ...row, hasWindow: true, windowEndsAt: '2026-12-22T00:00:00Z' };
    const { unmount } = renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={ended}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('Dates ended')).toBeInTheDocument();
    expect(screen.queryByText('Live')).not.toBeInTheDocument();
    unmount();
    renderWithProviders(
      <AutomationRow
        context={{ ...OPEN, accountPaused: true }}
        row={row}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('Account paused')).toBeInTheDocument();
    expect(screen.queryByText('Live')).not.toBeInTheDocument();
  });

  it.each([
    ['bad_text', /Instagram refused its text 5 times in a row/],
    ['post_deleted', /The post it answers was deleted/],
    ['a_later_reason', /It stopped by itself/],
  ])('says in words why it was stopped (%s)', async (stoppedReason, words) => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, stoppedReason }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText(words)).toBeInTheDocument();
    expect(screen.getByText('Stopped')).toBeInTheDocument();
    expect(
      screen.queryByText((text) => text.includes(stoppedReason)),
    ).not.toBeInTheDocument();
  });

  it('shows 0 for a follow step nobody used yet, "—" only without one (AU-S3)', async () => {
    const { unmount } = renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, hasFollowStep: true }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(
      await screen.findByRole('group', { name: /0 followers gained/ }),
    ).toHaveTextContent('0followers');
    unmount();
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, hasFollowStep: false }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(
      await screen.findByRole('group', { name: /no follow step/ }),
    ).toHaveTextContent('—followers');
  });

  it('shows the keywords, first button and first message the row summary says', async () => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{
          ...row,
          keywords: ['guide', 'price'],
          firstMessage: 'Here is the guide.',
          firstButtonTitle: 'Get the guide',
          messageCount: 3,
        }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('“guide” or “price”')).toBeInTheDocument();
    expect(screen.getByText('Get the guide')).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'First message: Here is the guide. (+2 more)',
      }),
    ).toBeInTheDocument();
  });

  it('says there is no message yet when the row has none', async () => {
    renderWithProviders(
      <AutomationRow context={OPEN} row={row} index={0} swipe={false} {...handlers()} />,
    );
    expect(await screen.findByText('No message yet')).toBeInTheDocument();
  });

  it('names what starts an automation that reads no keywords', async () => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, triggerType: 'tag_added' }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText('Tag added')).toBeInTheDocument();
    expect(screen.queryByText('Their words')).not.toBeInTheDocument();
  });

  it("shows the post's picture in the tile when it listens to one post", async () => {
    const on = handlers();
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, postId: '17890001' }}
        media={post}
        index={0}
        swipe={false}
        {...on}
      />,
    );
    const picture = await screen.findByTestId(`automations-row-picture-${row.id}`);
    expect(picture).toHaveAttribute('src', 'https://cdn.example/p.jpg');
    // A reel sits whole in a square, fit and centred — never a tall box, never cropped.
    expect(picture).toHaveClass('object-contain');
    expect(picture.closest('[data-slot="post-frame"]')).toHaveClass(
      'aspect-square',
      'size-11',
    );
    const play = screen.getByTestId(`automations-row-player-${row.id}`);
    expect(play).toHaveAccessibleName('Play the video');
    fireEvent.click(play);
    expect(
      await screen.findByTestId(`automations-row-player-${row.id}-video`),
    ).toHaveAttribute('src', 'https://cdn.example/p.mp4');
    const open = screen.getByTestId(`automations-row-player-${row.id}-open`);
    expect(open).toHaveAttribute('href', 'https://www.instagram.com/reel/abc/');
    expect(open).toHaveAttribute('target', '_blank');
    expect(screen.getByText('Reel')).toBeInTheDocument();
  });

  it('shows the icon for a picture that fails to load, and the picture once it has a new link', async () => {
    function RowWithNewLink() {
      const [picture, setPicture] = useState('https://cdn.example/ended.jpg');
      return (
        <>
          <button type="button" onClick={() => setPicture('https://cdn.example/new.jpg')}>
            New link
          </button>
          <AutomationRow
            context={OPEN}
            row={{ ...row, postId: '17890001' }}
            media={{ ...post, picture }}
            index={0}
            swipe={false}
            {...handlers()}
          />
        </>
      );
    }
    renderWithProviders(<RowWithNewLink />);
    const pictureId = `automations-row-picture-${row.id}`;
    fireEvent.error(await screen.findByTestId(pictureId));
    expect(screen.queryByTestId(pictureId)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'New link' }));
    expect(await screen.findByTestId(pictureId)).toHaveAttribute(
      'src',
      'https://cdn.example/new.jpg',
    );
  });

  it('plays the post but renders no link when its permalink is not https', async () => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, postId: '17890001' }}
        media={{ ...post, permalink: 'javascript:alert(1)' }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    fireEvent.click(await screen.findByTestId(`automations-row-player-${row.id}`));
    await screen.findByTestId(`automations-row-player-${row.id}-video`);
    expect(
      screen.queryByTestId(`automations-row-player-${row.id}-open`),
    ).not.toBeInTheDocument();
  });

  it('keeps the way-to-start icon, with no link, when the post is not loaded', async () => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, postId: '17890001' }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    await screen.findByTestId(`automations-row-${row.id}`);
    expect(
      screen.queryByTestId(`automations-row-picture-${row.id}`),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByTestId(`automations-row-player-${row.id}`),
    ).not.toBeInTheDocument();
  });

  // Round 2 #20: every comment row said "Comments on any post", one post or not.
  it.each([
    { what: 'any post', postId: null, media: null, line: 'Comments on any post' },
    {
      what: 'one post',
      postId: '17890001',
      media: { ...post, kind: 'post' as const },
      line: 'Comments on your post',
    },
    { what: 'one reel', postId: '17890001', media: post, line: 'Comments on your reel' },
    {
      what: 'one post not loaded',
      postId: '17890001',
      media: null,
      line: 'Comments on your post',
    },
  ])(
    'names the post a comment automation listens to ($what)',
    async ({ postId, media, line }) => {
      renderWithProviders(
        <AutomationRow
          context={OPEN}
          row={{ ...row, postId }}
          media={media}
          index={0}
          swipe={false}
          {...handlers()}
        />,
      );
      expect(
        await screen.findByText((text) => text.startsWith(`${line} ·`)),
      ).toBeInTheDocument();
    },
  );

  // Partly fixed bugs #20: a next-post or date-range automation still said "any post".
  it.each([
    {
      what: 'the next post, not posted yet',
      scope: { targetScope: 'next' as const, postId: null },
      line: /^Comments on your next post ·/,
    },
    {
      what: 'the next post, now posted',
      scope: { targetScope: 'next' as const, postId: '17890001' },
      line: /^Comments on your post ·/,
    },
    {
      what: 'a date range',
      scope: {
        targetScope: 'between' as const,
        targetStartsAt: '2026-12-01T12:00:00Z',
        targetEndsAt: '2026-12-31T12:00:00Z',
      },
      line: /^Comments on posts from (1 Dec|Dec 1)–(31 Dec|Dec 31) ·/,
    },
    {
      what: 'a date range without its dates',
      scope: {
        targetScope: 'between' as const,
        targetStartsAt: null,
        targetEndsAt: null,
      },
      line: /^Comments on posts in a date range ·/,
    },
    {
      what: 'a date range with only its start',
      scope: {
        targetScope: 'between' as const,
        targetStartsAt: '2026-12-01T12:00:00Z',
        targetEndsAt: null,
      },
      line: /^Comments on posts in a date range ·/,
    },
    {
      what: 'one post and the ones after it',
      scope: { targetScope: 'from_post' as const, postId: '17890001' },
      line: /^Comments on your post ·/,
    },
    {
      what: 'one post',
      scope: { targetScope: 'specific' as const, postId: '17890001' },
      line: /^Comments on your post ·/,
    },
    {
      what: 'any post',
      scope: { targetScope: 'any' as const },
      line: /^Comments on any post ·/,
    },
  ])('says which posts a comment automation answers ($what)', async ({ scope, line }) => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, ...scope }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText(line)).toBeInTheDocument();
  });

  it('keeps the way to start for a row that is not a comment automation', async () => {
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={{ ...row, triggerType: 'story_reply', postId: '17890001' }}
        index={0}
        swipe={false}
        {...handlers()}
      />,
    );
    expect(await screen.findByText(/^Replies to your story ·/)).toBeInTheDocument();
  });

  it('renders the swipe actions on narrow touch screens', async () => {
    renderWithProviders(
      <AutomationRow context={OPEN} row={row} index={0} swipe {...handlers()} />,
    );
    expect(await screen.findByTestId('automations-swipe-delete')).toBeInTheDocument();
  });

  it('offers Answer missed comments on a live comment automation', async () => {
    const user = userEvent.setup();
    const onAnswerMissed = vi.fn();
    renderWithProviders(
      <AutomationRow
        context={OPEN}
        row={row}
        index={0}
        swipe={false}
        {...handlers()}
        onAnswerMissed={onAnswerMissed}
      />,
    );
    await user.click(await screen.findByTestId('automations-row-menu'));
    await user.click(
      await screen.findByRole('menuitem', { name: 'Answer missed comments' }),
    );
    expect(onAnswerMissed).toHaveBeenCalled();
  });

  it.each([
    { status: 'draft', triggerType: 'comment' },
    { status: 'paused', triggerType: 'ad_comment' },
    { status: 'live', triggerType: 'live_comment' },
    { status: 'live', triggerType: 'story_reply' },
  ] as const)(
    'leaves Answer missed comments out of a $status $triggerType automation',
    async (over) => {
      const user = userEvent.setup();
      renderWithProviders(
        <AutomationRow
          context={OPEN}
          row={{ ...row, ...over }}
          index={0}
          swipe={false}
          {...handlers()}
          onAnswerMissed={vi.fn()}
        />,
      );
      await user.click(await screen.findByTestId('automations-row-menu'));
      expect(await screen.findByTestId('automations-row-duplicate')).toBeInTheDocument();
      expect(
        screen.queryByTestId('automations-row-answer-missed'),
      ).not.toBeInTheDocument();
    },
  );
});
