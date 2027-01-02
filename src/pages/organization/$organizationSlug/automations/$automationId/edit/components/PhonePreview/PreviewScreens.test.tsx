import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PostScreen, StoryScreen } from './PreviewScreens.tsx';

describe('PostScreen', () => {
  it('shows the picked post picture instead of the placeholder', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        handle="studio"
        postLabel="Post 1"
        comment={null}
        reply={null}
      />,
    );
    expect(await screen.findByTestId('builder-preview-picture')).toHaveAttribute(
      'src',
      'https://cdn.example/p.jpg',
    );
  });

  it('plays the picked reel inline in the phone on a tap — no popup — and pauses it', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        media={{
          id: '1',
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
        }}
        handle="studio"
        postLabel="Reel 1"
        comment={null}
        reply={null}
      />,
    );
    const play = await screen.findByTestId('builder-preview-player');
    expect(play).toHaveAccessibleName('Play the video');
    fireEvent.click(play);
    const video = await screen.findByTestId('builder-preview-video');
    expect(video).toHaveAttribute('src', 'https://cdn.example/p.mp4');
    expect(video).toHaveProperty('muted', true);
    expect(video).toHaveAttribute('playsinline');
    // Inside the phone's square, not in a popover or dialog.
    expect(video.closest('[data-slot="preview-media"]')).not.toBeNull();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('[data-radix-popper-content-wrapper]')).toBeNull();
    expect(screen.queryByTestId('builder-preview-player-open')).not.toBeInTheDocument();
    expect(play).toHaveAccessibleName('Pause the video');
    fireEvent.click(play);
    expect(screen.queryByTestId('builder-preview-video')).not.toBeInTheDocument();
    expect(screen.getByTestId('builder-preview-picture')).toBeInTheDocument();
  });

  it('offers no Play for a photo, and nothing opens from the media', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        media={{
          id: '1',
          kind: 'photo',
          picture: 'https://cdn.example/p.jpg',
          caption: null,
          videoUrl: null,
          permalink: null,
          publishedAt: null,
          likes: null,
          comments: null,
          isVideo: false,
          isLinkExpired: false,
        }}
        handle="studio"
        postLabel="Photo"
        comment={null}
        reply={null}
      />,
    );
    await screen.findByTestId('builder-preview-picture');
    expect(screen.queryByTestId('builder-preview-player')).not.toBeInTheDocument();
  });

  const picked = (kind: 'reel' | 'carousel' | 'photo') => ({
    id: '1',
    kind,
    picture: 'https://cdn.example/p.jpg',
    caption: null,
    videoUrl: null,
    permalink: null,
    publishedAt: null,
    likes: null,
    comments: null,
    isVideo: kind === 'reel',
    isLinkExpired: false,
  });
  const mediaBox = (picture: HTMLElement) =>
    picture.closest('[data-slot="preview-media"]');

  it('frames a reel square, fit and centred, and names its kind', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        media={picked('reel')}
        handle="studio"
        postLabel="Reel"
        comment={null}
        reply={null}
      />,
    );
    const picture = await screen.findByTestId('builder-preview-picture');
    expect(picture).toHaveClass('object-contain');
    const box = mediaBox(picture);
    expect(box).toHaveClass('aspect-square');
    expect(box?.querySelector('[data-kind="reel"]')).not.toBeNull();
  });

  it('frames a carousel square and shows its page dots', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        media={picked('carousel')}
        handle="studio"
        postLabel="Carousel"
        comment={null}
        reply={null}
      />,
    );
    const box = mediaBox(await screen.findByTestId('builder-preview-picture'));
    expect(box).toHaveClass('aspect-square');
    expect(box?.querySelector('[data-kind="carousel"]')).not.toBeNull();
    expect(screen.getByTestId('builder-preview-carousel-dots')).toBeInTheDocument();
  });

  it('frames a photo square, with no kind badge or dots', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        media={picked('photo')}
        handle="studio"
        postLabel="Photo"
        comment={null}
        reply={null}
      />,
    );
    const box = mediaBox(await screen.findByTestId('builder-preview-picture'));
    expect(box).toHaveClass('aspect-square');
    expect(box?.querySelector('[data-kind]')).toBeNull();
    expect(screen.queryByTestId('builder-preview-carousel-dots')).not.toBeInTheDocument();
  });

  it('keeps the placeholder when no post is picked', () => {
    renderWithProviders(
      <PostScreen handle="studio" postLabel="Any post" comment={null} reply={null} />,
    );
    expect(screen.queryByTestId('builder-preview-picture')).not.toBeInTheDocument();
    expect(screen.queryByTestId('builder-preview-player')).not.toBeInTheDocument();
  });
});

describe('StoryScreen', () => {
  it('shows the picked story picture', async () => {
    renderWithProviders(
      <StoryScreen picture="https://cdn.example/s.jpg" handle="studio" words={null} />,
    );
    expect(await screen.findByTestId('builder-preview-picture')).toHaveAttribute(
      'src',
      'https://cdn.example/s.jpg',
    );
  });
});
