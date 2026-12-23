import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { MessageMedia, type MessageMediaShape } from './MessageMedia.tsx';

/**
 * The larger view on a phone (Round 3 bug 5). jsdom matches no media query, so every test here
 * is below 768px; that the sheet is really painted over the chat is the browser's to say
 * (`tests/e2e/inbox-phone-layers.e2e.test.ts`).
 */
const canHover = vi.hoisted(() => ({ value: false }));
vi.mock('@/shared/hooks/useCanHover/index.ts', () => ({
  useCanHover: () => canHover.value,
}));

const CHAT = '/';
const PHOTO = 'https://cdn.example/a.jpg';
const CLIP = 'https://cdn.example/a.mp4';

const findTile = () => screen.findByRole('button', { name: 'Photo or video' });
const view = () => screen.queryByTestId('inbox-media-preview');

/** A photo in a chat opened from the list, so there is a page behind it. */
async function renderPhoto(props: Partial<Parameters<typeof MessageMedia>[0]> = {}) {
  const { router } = renderWithProviders(
    <MessageMedia type="image" url={PHOTO} shape="photo" {...props} />,
    { initialEntries: ['/?from=list', CHAT] },
  );
  const tile = await findTile();
  const { history } = router;
  const entry = history.location.state.__TSR_index;
  return { tile, history, entry };
}

describe('the larger view on a phone', () => {
  const kinds: Record<
    string,
    { type: string; url: string; shape: MessageMediaShape; drawn: 'img' | 'video' }
  > = {
    'a photo, a GIF or a sticker': {
      type: 'image',
      url: PHOTO,
      shape: 'photo',
      drawn: 'img',
    },
    'a video': { type: 'video', url: CLIP, shape: 'photo', drawn: 'video' },
    'a shared post': { type: 'share', url: PHOTO, shape: 'post', drawn: 'img' },
    'a shared reel': { type: 'ig_reel', url: CLIP, shape: 'post', drawn: 'video' },
    'a story': { type: 'story_mention', url: PHOTO, shape: 'story', drawn: 'img' },
    'a story video': { type: 'story_reply', url: CLIP, shape: 'story', drawn: 'video' },
    'a grid tile': { type: 'image', url: PHOTO, shape: 'tile', drawn: 'img' },
    'a grid video': { type: 'video', url: CLIP, shape: 'tile', drawn: 'video' },
  };
  it.each(Object.entries(kinds))(
    'opens %s on a tap, above the chat',
    async (_name, { type, url, shape, drawn }) => {
      const { tile } = await renderPhoto({ type, url, shape });
      expect(tile).toHaveAttribute('aria-haspopup', 'dialog');
      fireEvent.click(tile);
      const sheet = await screen.findByRole('dialog', {
        name: shape === 'post' ? 'Shared a post' : 'Photo or video',
      });
      expect(sheet).toHaveClass('z-overlay');
      expect(document.querySelector('[data-slot="drawer-overlay"]')).toHaveClass(
        'z-overlay',
      );
      expect(sheet.querySelector(drawn)).toHaveAttribute('src', url);
      if (drawn === 'video') {
        expect(sheet.querySelector('video')).toHaveAttribute('controls');
      }
    },
  );

  it('opens on a click too, where a phone-size window has a mouse', async () => {
    canHover.value = true;
    try {
      const { tile } = await renderPhoto();
      fireEvent.click(tile);
      expect(await screen.findByRole('dialog')).toBeInTheDocument();
    } finally {
      canHover.value = false;
    }
  });

  it('has no accessibility violations', async () => {
    const { tile } = await renderPhoto({ caption: 'Festive sale' });
    fireEvent.click(tile);
    expect(await axe(await screen.findByRole('dialog'))).toHaveNoViolations();
  });

  type History = Awaited<ReturnType<typeof renderPhoto>>['history'];
  const waysToClose: Record<string, (history: History) => void> = {
    'its close button': () =>
      fireEvent.click(within(view()!).getByRole('button', { name: 'Close' })),
    Escape: () => fireEvent.keyDown(view()!, { key: 'Escape' }),
    Back: (history) => act(() => history.back()),
  };
  it.each(Object.entries(waysToClose))(
    'closes on %s, twice in a row, on the same chat with nothing left in history',
    async (_way, close) => {
      const { tile, history, entry } = await renderPhoto();
      for (let opened = 0; opened < 2; opened += 1) {
        fireEvent.click(tile);
        await screen.findByRole('dialog');
        expect(history.location.state.__TSR_index).toBe(entry + 1);
        close(history);
        await waitFor(() => expect(view()).not.toBeInTheDocument());
        expect(history.location.href).toBe(CHAT);
        expect(history.location.state.__TSR_index).toBe(entry);
        await waitFor(() => expect(tile).toHaveFocus());
      }
    },
  );

  it('closes, and leaves nothing in history, when the picture will not load', async () => {
    const { tile, history, entry } = await renderPhoto({ type: 'video', url: CLIP });
    fireEvent.click(tile);
    const video = (await screen.findByRole('dialog')).querySelector('video');
    fireEvent.error(video!);
    await waitFor(() => expect(view()).not.toBeInTheDocument());
    expect(history.location.state.__TSR_index).toBe(entry);
  });

  it('keeps a shared post open on its caption when the picture will not load', async () => {
    const { tile } = await renderPhoto({
      type: 'ig_reel',
      url: CLIP,
      shape: 'post',
      caption: 'Festive sale',
    });
    fireEvent.click(tile);
    const sheet = await screen.findByRole('dialog');
    fireEvent.error(sheet.querySelector('video')!);
    await waitFor(() => expect(sheet.querySelector('video')).toBeNull());
    expect(within(sheet).getByText('Festive sale')).toBeInTheDocument();
  });

  it('leaves nothing in history when its message goes while it is open', async () => {
    const { router, unmount } = renderWithProviders(
      <MessageMedia type="image" url={PHOTO} shape="photo" />,
    );
    const entry = router.history.location.state.__TSR_index;
    fireEvent.click(await findTile());
    await screen.findByRole('dialog');
    unmount();
    expect(router.history.location.state.__TSR_index).toBe(entry);
  });

  it('steps back off an entry whose view is gone, as after a reload', async () => {
    function LoadedLater() {
      const [isLoaded, setIsLoaded] = useState(false);
      return isLoaded ? (
        <MessageMedia type="image" url={PHOTO} shape="photo" />
      ) : (
        <button type="button" onClick={() => setIsLoaded(true)}>
          Load the messages
        </button>
      );
    }
    const { router } = renderWithProviders(<LoadedLater />);
    const load = await screen.findByRole('button', { name: 'Load the messages' });
    const entry = router.history.location.state.__TSR_index;
    act(() => router.history.push(CHAT, { mediaView: 'a-view-from-before-the-reload' }));
    fireEvent.click(load);
    await findTile();
    expect(view()).not.toBeInTheDocument();
    expect(router.history.location.state.__TSR_index).toBe(entry);
  });
});
