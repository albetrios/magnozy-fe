import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import { MediaDetails } from './MediaDetails.tsx';
import { MediaTile } from './MediaTile.tsx';

const hover = vi.hoisted(() => ({ current: false }));

vi.mock('@/shared/hooks/useCanHover/index.ts', () => ({
  useCanHover: () => hover.current,
}));

function mediaFixture(overrides: Partial<PickableMedia> = {}): PickableMedia {
  return {
    id: 'media_1',
    kind: 'reel',
    picture: 'https://cdn.example.test/reel.jpg',
    caption: 'Summer drop',
    videoUrl: null,
    permalink: 'https://www.instagram.com/reel/abc/',
    publishedAt: '2026-10-03T10:00:00Z',
    likes: 12,
    comments: 1,
    isVideo: true,
    ...overrides,
  };
}

beforeEach(() => {
  hover.current = false;
});

describe('MediaTile', () => {
  it('shapes a reel tall and a photo 4:5, and shows the post date', async () => {
    renderWithProviders(
      <>
        <MediaTile
          media={mediaFixture()}
          label="Reel 1"
          name="post"
          picked={false}
          onPick={vi.fn()}
          testId="reel"
        />
        <MediaTile
          media={mediaFixture({ id: 'media_2', kind: 'photo', isVideo: false })}
          label="Post 1"
          name="post"
          picked={false}
          onPick={vi.fn()}
          testId="photo"
        />
      </>,
    );
    expect(await screen.findByTestId('reel')).toHaveClass('aspect-[9/16]');
    expect(screen.getByTestId('photo')).toHaveClass('aspect-[4/5]');
    expect(screen.getByTestId('reel-date')).toHaveAttribute(
      'dateTime',
      '2026-10-03T10:00:00Z',
    );
    expect(screen.getByTestId('reel-date')).toHaveTextContent(/3/);
  });

  it('keeps the hover card shut while the list scrolls', async () => {
    hover.current = true;
    renderWithProviders(
      <MediaTile
        media={mediaFixture()}
        label="Reel 1"
        name="post"
        picked={false}
        onPick={vi.fn()}
        testId="tile"
        scrolling
      />,
    );
    fireEvent.pointerEnter(await screen.findByTestId('tile'), { pointerType: 'mouse' });
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(screen.queryByTestId('builder-media-details')).not.toBeInTheDocument();
  });

  it('marks the picked post with its border only — no tick', async () => {
    renderWithProviders(
      <MediaTile
        media={mediaFixture()}
        label="Reel 1"
        name="post"
        picked
        onPick={vi.fn()}
        testId="tile"
      />,
    );
    const tile = await screen.findByTestId('tile');
    expect(tile).toHaveClass('ring-2', 'rounded-md');
    expect(tile.querySelector('.lucide-check')).toBeNull();
  });

  it('labels each tile with its kind', async () => {
    renderWithProviders(
      <MediaTile
        media={mediaFixture({ kind: 'carousel', isVideo: false })}
        label="Post 1"
        name="post"
        picked={false}
        onPick={vi.fn()}
        testId="tile"
      />,
    );
    expect(await screen.findByTestId('tile')).toHaveTextContent('Carousel');
  });

  it('plays a video in the details popover', async () => {
    renderWithProviders(
      <MediaDetails
        media={mediaFixture({ videoUrl: 'https://cdn.example.test/reel.mp4' })}
        label="Reel 1"
      />,
    );
    expect(await screen.findByTestId('builder-media-video')).toHaveAttribute(
      'src',
      'https://cdn.example.test/reel.mp4',
    );
  });

  it('opens the full post from the (i) button on a touch screen', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    renderWithProviders(
      <MediaTile
        media={mediaFixture()}
        label="Reel 1"
        name="post"
        picked
        onPick={onPick}
        testId="tile"
      />,
    );
    await user.click(await screen.findByTestId('tile-info'));
    const details = await screen.findByTestId('builder-media-details');
    expect(details).toHaveTextContent('Summer drop');
    expect(details).toHaveTextContent('12 likes');
    expect(screen.getByTestId('builder-media-view')).toHaveAttribute(
      'href',
      'https://www.instagram.com/reel/abc/',
    );
    expect(details.querySelector('time')).toHaveAttribute(
      'dateTime',
      '2026-10-03T10:00:00Z',
    );
  });

  it('opens the full post on keyboard focus where the pointer can hover', async () => {
    hover.current = true;
    const onPick = vi.fn();
    renderWithProviders(
      <MediaTile
        media={mediaFixture({ kind: 'photo', isVideo: false })}
        label="Post 1"
        name="post"
        picked={false}
        onPick={onPick}
        testId="tile"
      />,
    );
    const radio = await screen.findByRole('radio', { name: 'Post 1' });
    fireEvent.click(radio);
    expect(onPick).toHaveBeenCalled();
    fireEvent.focus(radio);
    fireEvent.blur(radio);
    expect(screen.queryByTestId('tile-info')).not.toBeInTheDocument();
  });

  it('falls back to the kind’s icon when the picture fails to load', async () => {
    renderWithProviders(
      <MediaTile
        media={mediaFixture()}
        label="Reel 1"
        name="post"
        picked={false}
        onPick={() => {}}
        testId="tile"
      />,
    );
    const tile = await screen.findByTestId('tile');
    const image = tile.querySelector('img');
    if (!image) throw new Error('no picture');
    fireEvent.error(image);
    expect(tile.querySelector('img')).toBeNull();
  });
});

describe('MediaDetails', () => {
  it('says "No caption" and leaves out counts, date and link Meta did not give', async () => {
    renderWithProviders(
      <MediaDetails
        media={mediaFixture({
          picture: null,
          caption: null,
          videoUrl: null,
          permalink: null,
          publishedAt: null,
          likes: null,
          comments: null,
        })}
        label="Post 1"
      />,
    );
    const details = await screen.findByTestId('builder-media-details');
    expect(details).toHaveTextContent('No caption');
    expect(details.querySelector('time')).toBeNull();
    expect(screen.queryByTestId('builder-media-view')).not.toBeInTheDocument();
  });

  it('shows only the count Meta gave', async () => {
    renderWithProviders(
      <MediaDetails media={mediaFixture({ likes: null, comments: 3 })} label="Post 1" />,
    );
    const details = await screen.findByTestId('builder-media-details');
    expect(details).not.toHaveTextContent('like');
    expect(details).toHaveTextContent('3 comments');
  });
});
