import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import { MediaDetails } from './MediaDetails.tsx';
import { MediaTile } from './MediaTile.tsx';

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
    isLinkExpired: false,
    ...overrides,
  };
}

describe('MediaTile', () => {
  it('draws a reel and a photo in the same square, fit and centred, with the post date', async () => {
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
    for (const id of ['reel', 'photo']) {
      const tile = await screen.findByTestId(id);
      expect(tile).toHaveClass('size-28');
      expect(tile.querySelector('[data-slot="post-frame"]')).toHaveClass('aspect-square');
      expect(tile.querySelector('img')).toHaveClass('object-contain');
    }
    expect(screen.getByTestId('reel-date')).toHaveAttribute(
      'dateTime',
      '2026-10-03T10:00:00Z',
    );
    expect(screen.getByTestId('reel-date')).toHaveTextContent(/3/);
  });

  it('plays nothing and opens nothing when the pointer rests on a tile', async () => {
    renderWithProviders(
      <MediaTile
        media={mediaFixture({ videoUrl: 'https://cdn.example.test/reel.mp4' })}
        label="Reel 1"
        name="post"
        picked={false}
        onPick={vi.fn()}
        testId="tile"
      />,
    );
    const tile = await screen.findByTestId('tile');
    fireEvent.pointerEnter(tile, { pointerType: 'mouse' });
    fireEvent.mouseEnter(tile);
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(document.querySelector('video')).toBeNull();
    expect(screen.queryByTestId('builder-media-details')).not.toBeInTheDocument();
    expect(tile.querySelector('img')).toBeInTheDocument();
  });

  it('plays a reel inline in its square only from its Play button, and pauses it', async () => {
    const user = userEvent.setup();
    const onPick = vi.fn();
    renderWithProviders(
      <MediaTile
        media={mediaFixture({ videoUrl: 'https://cdn.example.test/reel.mp4' })}
        label="Reel 1"
        name="post"
        picked={false}
        onPick={onPick}
        testId="tile"
      />,
    );
    const play = await screen.findByRole('button', { name: 'Play Reel 1' });
    await user.click(play);
    const video = await screen.findByTestId('tile-video');
    expect(video).toHaveAttribute('src', 'https://cdn.example.test/reel.mp4');
    expect(video).toHaveProperty('muted', true);
    expect(video.closest('[data-testid="tile"]')).not.toBeNull();
    expect(onPick).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Pause Reel 1' }));
    expect(screen.queryByTestId('tile-video')).not.toBeInTheDocument();
  });

  it('stops a playing reel as soon as the list scrolls', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [scrolling, setScrolling] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setScrolling((on) => !on)}>
            scroll
          </button>
          <MediaTile
            media={mediaFixture({ videoUrl: 'https://cdn.example.test/reel.mp4' })}
            label="Reel 1"
            name="post"
            picked={false}
            onPick={vi.fn()}
            testId="tile"
            scrolling={scrolling}
          />
        </>
      );
    }
    renderWithProviders(<Harness />);
    await user.click(await screen.findByRole('button', { name: 'Play Reel 1' }));
    expect(await screen.findByTestId('tile-video')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'scroll' }));
    expect(screen.queryByTestId('tile-video')).not.toBeInTheDocument();
    // Once the scroll settles the still stays: nothing restarts by itself.
    await user.click(screen.getByRole('button', { name: 'scroll' }));
    expect(screen.queryByTestId('tile-video')).not.toBeInTheDocument();
  });

  it('offers no Play for a photo or a reel without a video file', async () => {
    renderWithProviders(
      <>
        <MediaTile
          media={mediaFixture({ kind: 'photo', isVideo: false })}
          label="Post 1"
          name="post"
          picked={false}
          onPick={vi.fn()}
          testId="photo"
        />
        <MediaTile
          media={mediaFixture({ id: 'media_2' })}
          label="Reel 1"
          name="post"
          picked={false}
          onPick={vi.fn()}
          testId="reel"
        />
      </>,
    );
    await screen.findByTestId('photo');
    expect(screen.queryByTestId('photo-play')).not.toBeInTheDocument();
    expect(screen.queryByTestId('reel-play')).not.toBeInTheDocument();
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

  it('opens the full post from the (i) button', async () => {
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

  it('picks the post from its radio, with the (i) button reachable by keyboard', async () => {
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
    expect(screen.getByTestId('tile-info')).toHaveAccessibleName();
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

  it('renders no link when the permalink is not https', async () => {
    renderWithProviders(
      <MediaDetails
        media={mediaFixture({ permalink: 'javascript:alert(1)' })}
        label="Post 1"
      />,
    );
    await screen.findByTestId('builder-media-details');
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
