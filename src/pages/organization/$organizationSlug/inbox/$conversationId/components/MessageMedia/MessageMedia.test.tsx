import { fireEvent, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { isVideoMedia } from './message-media.util.ts';
import { MessageMedia } from './MessageMedia.tsx';

const canHover = vi.hoisted(() => ({ value: false }));
vi.mock('@/shared/hooks/useCanHover/index.ts', () => ({
  useCanHover: () => canHover.value,
}));

describe('isVideoMedia', () => {
  it("reads Meta's reel and video types as video", () => {
    expect(isVideoMedia({ type: 'ig_reel', url: null })).toBe(true);
    expect(isVideoMedia({ type: 'video', url: null })).toBe(true);
  });

  it('reads a video link as video whatever the type says', () => {
    expect(
      isVideoMedia({ type: 'story_mention', url: 'https://cdn.example/a.mp4?x=1' }),
    ).toBe(true);
  });

  it('reads a picture as a picture', () => {
    expect(isVideoMedia({ type: 'image', url: 'https://cdn.example/a.jpg' })).toBe(false);
  });
});

describe('MessageMedia', () => {
  it('shows a plain tile when Meta no longer serves the link', async () => {
    renderWithProviders(<MessageMedia type="image" url={null} shape="photo" />);
    expect(await screen.findByText('Photo or video')).toBeInTheDocument();
  });

  it('falls back to the tile when the picture fails to load', async () => {
    renderWithProviders(
      <MessageMedia type="video" url="https://cdn.example/gone.mp4" shape="photo" />,
    );
    const thumb = await screen.findByRole('button', { name: 'Photo or video' });
    const video = thumb.querySelector('video');
    expect(video).not.toBeNull();
    if (video) fireEvent.error(video);
    expect(await screen.findByText('Photo or video')).toBeInTheDocument();
  });

  it('draws a picture inline', async () => {
    renderWithProviders(
      <MessageMedia type="image" url="https://cdn.example/a.jpg" shape="photo" />,
    );
    const thumb = await screen.findByRole('button', { name: 'Photo or video' });
    expect(thumb.querySelector('img')).toHaveAttribute(
      'src',
      'https://cdn.example/a.jpg',
    );
  });

  it('plays a video on a tap and pauses it on the next', async () => {
    renderWithProviders(
      <MessageMedia type="ig_reel" url="https://cdn.example/reel.mp4" shape="post" />,
    );
    const thumb = await screen.findByRole('button', { name: 'Photo or video' });
    expect(thumb).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(thumb);
    expect(thumb).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(thumb);
    expect(thumb).toHaveAttribute('aria-pressed', 'false');
  });

  it('tries a story link that will not load as a picture as a video', async () => {
    renderWithProviders(
      <MessageMedia type="story_mention" url="https://cdn.example/story" shape="story" />,
    );
    const thumb = await screen.findByRole('button', { name: 'Photo or video' });
    const img = thumb.querySelector('img');
    expect(img).not.toBeNull();
    if (img) fireEvent.error(img);
    expect(thumb.querySelector('video')).toHaveAttribute(
      'src',
      'https://cdn.example/story',
    );
  });

  describe('a tile of a message grid (lane 12 #5)', () => {
    it('draws a square as wide as its column', async () => {
      renderWithProviders(
        <MessageMedia type="image" url="https://cdn.example/a.jpg" shape="tile" />,
      );
      const thumb = await screen.findByRole('button', { name: 'Photo or video' });
      expect(thumb).toHaveClass('aspect-square', 'w-full', 'rounded-xl');
    });

    it('keeps its larger view where there is hover', async () => {
      canHover.value = true;
      try {
        renderWithProviders(
          <MessageMedia type="image" url="https://cdn.example/a.jpg" shape="tile" />,
        );
        const thumb = await screen.findByRole('button', { name: 'Photo or video' });
        fireEvent.pointerEnter(thumb);
        await waitFor(() =>
          expect(
            document.querySelectorAll('img[src="https://cdn.example/a.jpg"]'),
          ).toHaveLength(2),
        );
      } finally {
        canHover.value = false;
      }
    });

    it('keeps a plain square when Meta no longer serves the link', async () => {
      renderWithProviders(<MessageMedia type="image" url={null} shape="tile" />);
      expect(await screen.findByText('Photo or video')).toHaveClass('aspect-square');
    });
  });
});
