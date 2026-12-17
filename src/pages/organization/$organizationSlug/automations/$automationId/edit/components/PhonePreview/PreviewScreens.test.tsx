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

  it('plays the picked reel in a popover, with a link to Instagram', async () => {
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
        }}
        handle="studio"
        postLabel="Reel 1"
        comment={null}
        reply={null}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-preview-player'));
    expect(await screen.findByTestId('builder-preview-player-video')).toHaveAttribute(
      'src',
      'https://cdn.example/p.mp4',
    );
    const open = screen.getByTestId('builder-preview-player-open');
    expect(open).toHaveAttribute('href', 'https://www.instagram.com/reel/abc/');
    expect(open).toHaveAttribute('rel', 'noopener noreferrer');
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
  });
  const mediaBox = (picture: HTMLElement) =>
    picture.closest('[data-slot="preview-media"]');

  it('frames a reel full height (9:16) and names its kind', async () => {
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
    const box = mediaBox(await screen.findByTestId('builder-preview-picture'));
    expect(box).toHaveAttribute('data-frame', 'tall');
    expect(box?.querySelector('[data-kind="reel"]')).not.toBeNull();
  });

  it('frames a carousel at its picture’s shape and shows its page dots', async () => {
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
    const image = await screen.findByTestId('builder-preview-picture');
    expect(mediaBox(image)).toHaveAttribute('data-frame', 'square');
    Object.defineProperty(image, 'naturalWidth', { value: 1080 });
    Object.defineProperty(image, 'naturalHeight', { value: 1350 });
    fireEvent.load(image);
    expect(mediaBox(image)).toHaveAttribute('data-frame', 'portrait');
    expect(screen.getByTestId('builder-preview-carousel-dots')).toBeInTheDocument();
  });

  it('frames a landscape photo at 1.91:1, with no kind badge', async () => {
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
    const image = await screen.findByTestId('builder-preview-picture');
    Object.defineProperty(image, 'naturalWidth', { value: 1920 });
    Object.defineProperty(image, 'naturalHeight', { value: 1080 });
    fireEvent.load(image);
    expect(mediaBox(image)).toHaveAttribute('data-frame', 'landscape');
    expect(mediaBox(image)?.querySelector('[data-kind]')).toBeNull();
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
