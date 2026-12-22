import type * as ReactRouter from '@tanstack/react-router';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { isVideoMedia } from './message-media.util.ts';
import { MessageMedia } from './MessageMedia.tsx';

const blocker = vi.hoisted(() => ({
  ask: null as ((navigation: { action: string }) => boolean) | null,
}));
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof ReactRouter>()),
  useBlocker: (options: { shouldBlockFn: typeof blocker.ask }) => {
    blocker.ask = options.shouldBlockFn;
  },
}));
const touch = vi.hoisted(() => ({ canHover: true }));
vi.mock('@/shared/hooks/useCanHover/index.ts', () => ({
  useCanHover: () => touch.canHover,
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
});

describe('MessageMedia under a pointer', () => {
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
    touch.canHover = false;
    blocker.ask = null;
  });
  afterEach(() => {
    touch.canHover = true;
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
    // Over the phone's thread layer (z-[55]): below it the sheet opens unseen.
    expect(preview).toHaveClass('z-[60]');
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

  // A memory history never asks a blocker about Back, so the guard's answer is read here.
  it("closes on the phone's Back, which stays in the chat", async () => {
    renderWithProviders(
      <MessageMedia type="share" url={null} shape="post" caption={caption} />,
    );
    const lines = await screen.findByTestId('inbox-shared-post-caption');
    expect(blocker.ask).toBeNull();
    fireEvent.click(lines);
    await screen.findByTestId('inbox-media-preview');
    expect(blocker.ask?.({ action: 'PUSH' })).toBe(false);
    expect(screen.getByTestId('inbox-media-preview')).toBeInTheDocument();
    let stays: boolean | undefined;
    act(() => {
      stays = blocker.ask?.({ action: 'BACK' });
    });
    expect(stays).toBe(true);
    await waitFor(() =>
      expect(screen.queryByTestId('inbox-media-preview')).not.toBeInTheDocument(),
    );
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
