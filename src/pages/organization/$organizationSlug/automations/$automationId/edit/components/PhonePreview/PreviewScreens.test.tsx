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
