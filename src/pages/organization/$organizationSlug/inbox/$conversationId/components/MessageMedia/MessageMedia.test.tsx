import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type * as MediaQuery from '@/shared/hooks/useMediaQuery/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type * as MediaUtil from './message-media.util.ts';
import { isVideoMedia, previewPlacementBeside } from './message-media.util.ts';
import { MessageMedia } from './MessageMedia.tsx';

vi.mock('./message-media.util.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof MediaUtil>();
  return { ...actual, previewPlacementBeside: vi.fn(actual.previewPlacementBeside) };
});

const canHover = vi.hoisted(() => ({ value: false }));
vi.mock('@/shared/hooks/useCanHover/index.ts', () => ({
  useCanHover: () => canHover.value,
}));
// From 768px: on a phone every tile opens a sheet (`PhoneMediaView.test.tsx`).
vi.mock('@/shared/hooks/useMediaQuery/index.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof MediaQuery>()),
  useMediaQuery: () => true,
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

describe('previewPlacementBeside — a grid tile’s larger view clears the grid (lane 12 #5)', () => {
  // A 240px grid of two 118px columns and a 4px gap, at 100–340px of a 1,280px viewport.
  const area = { left: 100, right: 340 };
  const firstColumn = { left: 100, right: 218 };
  const secondColumn = { left: 222, right: 340 };

  it('opens on the roomier right, past the grid’s right edge, from either column', () => {
    expect(
      previewPlacementBeside({ tile: firstColumn, area, viewportWidth: 1_280 }),
    ).toEqual({ side: 'right', sideOffset: 134 });
    expect(
      previewPlacementBeside({ tile: secondColumn, area, viewportWidth: 1_280 }),
    ).toEqual({ side: 'right', sideOffset: 12 });
  });

  it('opens on the left, past the grid’s left edge, when the left has more room', () => {
    const outgoing = { left: 900, right: 1_140 };
    expect(
      previewPlacementBeside({
        tile: { left: 900, right: 1_018 },
        area: outgoing,
        viewportWidth: 1_280,
      }),
    ).toEqual({ side: 'left', sideOffset: 12 });
    expect(
      previewPlacementBeside({
        tile: { left: 1_022, right: 1_140 },
        area: outgoing,
        viewportWidth: 1_280,
      }),
    ).toEqual({ side: 'left', sideOffset: 134 });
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

  it('tries again when a fresh link comes for a picture that would not load (fix-inbox-truth-and-handover #3)', async () => {
    function Photo() {
      const [url, setUrl] = useState('https://files.example/a.jpg?signed=old');
      return (
        <>
          <button
            type="button"
            onClick={() => setUrl('https://files.example/a.jpg?signed=new')}
          >
            read again
          </button>
          <MessageMedia type="image" url={url} shape="photo" />
        </>
      );
    }
    renderWithProviders(<Photo />);
    const thumb = await screen.findByRole('button', { name: 'Photo or video' });
    fireEvent.error(thumb.querySelector('img') as HTMLImageElement);
    fireEvent.error(thumb.querySelector('video') as HTMLVideoElement);
    expect(await screen.findByText('Photo or video')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'read again' }));

    const again = await screen.findByRole('button', { name: 'Photo or video' });
    expect(again.querySelector('img')).toHaveAttribute(
      'src',
      'https://files.example/a.jpg?signed=new',
    );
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

  it('plays a story video on a tap and pauses it on the next', async () => {
    renderWithProviders(
      <MessageMedia type="video" url="https://cdn.example/story.mp4" shape="story" />,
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

    it('does not open its larger view by itself when a fresh link brings the picture back', async () => {
      canHover.value = true;
      try {
        const urls = {
          old: 'https://files.example/a.jpg?1',
          fresh: 'https://files.example/a.jpg?2',
        };
        function Tile() {
          const [url, setUrl] = useState(urls.old);
          return (
            <>
              <button type="button" onClick={() => setUrl(urls.fresh)}>
                read again
              </button>
              <MessageMedia type="image" url={url} shape="tile" />
            </>
          );
        }
        renderWithProviders(<Tile />);
        const shown = (url: string) => document.querySelectorAll(`img[src="${url}"]`);
        const thumb = await screen.findByRole('button', { name: 'Photo or video' });
        fireEvent.pointerEnter(thumb);
        await waitFor(() => expect(shown(urls.old)).toHaveLength(2));
        fireEvent.error(thumb.querySelector('img') as HTMLImageElement);
        fireEvent.error(thumb.querySelector('video') as HTMLVideoElement);
        await waitFor(() => expect(thumb).not.toBeInTheDocument());

        fireEvent.click(screen.getByText('read again'));

        await waitFor(() => expect(shown(urls.fresh)).toHaveLength(1));
        await act(() => new Promise((resolve) => setTimeout(resolve, 400)));
        expect(shown(urls.fresh)).toHaveLength(1);
      } finally {
        canHover.value = false;
      }
    });

    it('keeps a plain square when Meta no longer serves the link', async () => {
      renderWithProviders(<MessageMedia type="image" url={null} shape="tile" />);
      expect(await screen.findByText('Photo or video')).toHaveClass('aspect-square');
    });
  });

  describe('the tiles of a grid (lane 12 #5 review)', () => {
    /** Two tiles in one grid, as `MessageBubble`'s grid draws them. */
    function Grid({ urls }: { urls: string[] }) {
      const grid = useRef<HTMLSpanElement>(null);
      return (
        <span ref={grid} role="group" aria-label="Photos and videos">
          {urls.map((url, index) => (
            <MessageMedia
              key={url}
              type={url.endsWith('.mp4') ? 'video' : 'image'}
              url={url}
              shape="tile"
              label={`Photo or video ${index + 1} of ${urls.length}`}
              previewClearOf={grid}
            />
          ))}
        </span>
      );
    }

    /** How many times a picture shows: inline, and once more while its larger view is open. */
    const shown = (url: string) => document.querySelectorAll(`img[src="${url}"]`).length;

    it('places each larger view beside the whole grid', async () => {
      canHover.value = true;
      try {
        renderWithProviders(
          <Grid urls={['https://cdn.example/one.jpg', 'https://cdn.example/two.jpg']} />,
        );
        const tile = await screen.findByRole('button', { name: 'Photo or video 1 of 2' });
        const grid = screen.getByRole('group', { name: 'Photos and videos' });
        grid.getBoundingClientRect = () => new DOMRect(100, 0, 240, 118);
        tile.getBoundingClientRect = () => new DOMRect(100, 0, 118, 118);
        fireEvent.pointerEnter(tile);
        await waitFor(() => expect(shown('https://cdn.example/one.jpg')).toBe(2));
        expect(previewPlacementBeside).toHaveBeenLastCalledWith({
          tile: expect.objectContaining({ left: 100, right: 218 }),
          area: expect.objectContaining({ left: 100, right: 340 }),
          viewportWidth: window.innerWidth,
        });
      } finally {
        canHover.value = false;
      }
    });

    it('opens the next tile’s larger view when the pointer moves on to it', async () => {
      canHover.value = true;
      try {
        renderWithProviders(
          <Grid urls={['https://cdn.example/one.jpg', 'https://cdn.example/two.jpg']} />,
        );
        const first = await screen.findByRole('button', {
          name: 'Photo or video 1 of 2',
        });
        const second = screen.getByRole('button', { name: 'Photo or video 2 of 2' });
        fireEvent.pointerEnter(first);
        await waitFor(() => expect(shown('https://cdn.example/one.jpg')).toBe(2));
        fireEvent.pointerLeave(first);
        fireEvent.pointerEnter(second);
        await waitFor(() => expect(shown('https://cdn.example/two.jpg')).toBe(2));
        await waitFor(() => expect(shown('https://cdn.example/one.jpg')).toBe(1));
      } finally {
        canHover.value = false;
      }
    });

    it('opens a tile’s larger view on a tap on a touch screen, and closes it on Escape', async () => {
      renderWithProviders(
        <Grid urls={['https://cdn.example/one.jpg', 'https://cdn.example/two.jpg']} />,
      );
      const tile = await screen.findByRole('button', { name: 'Photo or video 2 of 2' });
      fireEvent.click(tile);
      const view = await screen.findByRole('dialog', { name: 'Photo or video 2 of 2' });
      expect(view.querySelector('img')).toHaveAttribute(
        'src',
        'https://cdn.example/two.jpg',
      );

      fireEvent.keyDown(view, { key: 'Escape' });
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(tile).toHaveFocus();
    });

    it('closes a tapped larger view on a tap outside it', async () => {
      renderWithProviders(
        <Grid urls={['https://cdn.example/one.jpg', 'https://cdn.example/two.jpg']} />,
      );
      fireEvent.click(
        await screen.findByRole('button', { name: 'Photo or video 1 of 2' }),
      );
      await screen.findByRole('dialog');
      await userEvent.click(document.body);
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    });

    it('plays a video tile in its larger view on a touch screen, not in place', async () => {
      renderWithProviders(
        <Grid urls={['https://cdn.example/one.jpg', 'https://cdn.example/clip.mp4']} />,
      );
      const tile = await screen.findByRole('button', { name: 'Photo or video 2 of 2' });
      expect(tile).not.toHaveAttribute('aria-pressed');
      fireEvent.click(tile);
      const view = await screen.findByRole('dialog');
      expect(view.querySelector('video')).toHaveAttribute('autoplay');
    });

    it('keeps a single photo as it was on a touch screen: no larger view on a tap', async () => {
      renderWithProviders(
        <MessageMedia type="image" url="https://cdn.example/a.jpg" shape="photo" />,
      );
      fireEvent.click(await screen.findByRole('button', { name: 'Photo or video' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });
});

describe('MessageMedia under a pointer', () => {
  beforeEach(() => {
    canHover.value = true;
  });
  afterEach(() => {
    canHover.value = false;
  });

  it('shows the whole caption beside the chat on hover, and opens no sheet on a click', async () => {
    const user = userEvent.setup();
    const caption = 'Festive sale: flat 30% off on all kurtis till Sunday.';
    renderWithProviders(
      <MessageMedia
        type="share"
        url="https://cdn.example/a.jpg"
        shape="post"
        caption={caption}
      />,
    );
    const thumb = await screen.findByRole('button', { name: 'Photo or video' });
    await user.hover(thumb);
    await waitFor(() => expect(screen.getAllByText(caption)).toHaveLength(2));
    await user.click(thumb);
    expect(screen.queryByTestId('inbox-media-preview')).not.toBeInTheDocument();
  });
});

describe('MessageMedia on a touch screen (Round 3 bug 14)', () => {
  const caption =
    'Festive sale: flat 30% off on all kurtis till Sunday. Sizes S to XXL, free shipping.';

  beforeEach(() => {
    canHover.value = false;
  });
  it('opens the shared post with its whole caption on a tap, and closes on Escape', async () => {
    renderWithProviders(
      <MessageMedia
        type="share"
        url="https://cdn.example/a.jpg"
        shape="post"
        caption={caption}
      />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Photo or video' }));
    const preview = await screen.findByTestId('inbox-media-preview');
    expect(preview).toHaveClass('z-overlay');
    const whole = within(preview).getByText(caption);
    expect(whole.className).not.toContain('line-clamp');
    expect(preview.querySelector('img')).toHaveAttribute(
      'src',
      'https://cdn.example/a.jpg',
    );
    fireEvent.keyDown(preview, { key: 'Escape' });
    await waitFor(() =>
      expect(screen.queryByTestId('inbox-media-preview')).not.toBeInTheDocument(),
    );
  });

  it('closes on Back, which stays in the chat, and hands focus back to the caption', async () => {
    const { router } = renderWithProviders(
      <MessageMedia type="share" url={null} shape="post" caption={caption} />,
    );
    const lines = await screen.findByTestId('inbox-shared-post-caption');
    const { href, state } = router.history.location;
    fireEvent.click(lines);
    await screen.findByTestId('inbox-media-preview');
    act(() => router.history.back());
    await waitFor(() =>
      expect(screen.queryByTestId('inbox-media-preview')).not.toBeInTheDocument(),
    );
    expect(router.history.location.href).toBe(href);
    expect(router.history.location.state.__TSR_index).toBe(state.__TSR_index);
    await waitFor(() => expect(lines).toHaveFocus());
  });

  it('closes on a tap on ×', async () => {
    renderWithProviders(
      <MessageMedia type="share" url={null} shape="post" caption={caption} />,
    );
    fireEvent.click(await screen.findByTestId('inbox-shared-post-caption'));
    const preview = await screen.findByTestId('inbox-media-preview');
    fireEvent.click(within(preview).getByRole('button', { name: 'Close' }));
    await waitFor(() =>
      expect(screen.queryByTestId('inbox-media-preview')).not.toBeInTheDocument(),
    );
  });

  it('opens from the caption too, also when Meta no longer serves the picture', async () => {
    renderWithProviders(
      <MessageMedia type="share" url={null} shape="post" caption={caption} />,
    );
    fireEvent.click(await screen.findByTestId('inbox-shared-post-caption'));
    expect(
      within(await screen.findByTestId('inbox-media-preview')).getByText(caption),
    ).toBeInTheDocument();
  });

  it('plays a reel in the preview, with controls', async () => {
    renderWithProviders(
      <MessageMedia type="ig_reel" url="https://cdn.example/reel.mp4" shape="post" />,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Photo or video' }));
    const preview = await screen.findByTestId('inbox-media-preview');
    expect(preview.querySelector('video')).toHaveAttribute('controls');
  });
});
