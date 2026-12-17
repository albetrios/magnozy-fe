import { screen } from '@testing-library/react';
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

  it('links the play button to the post on Instagram, in a new tab', async () => {
    renderWithProviders(
      <PostScreen
        picture="https://cdn.example/p.jpg"
        permalink="https://www.instagram.com/reel/abc/"
        handle="studio"
        postLabel="Reel 1"
        comment={null}
        reply={null}
      />,
    );
    const link = await screen.findByTestId('builder-preview-post-link');
    expect(link).toHaveAttribute('href', 'https://www.instagram.com/reel/abc/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps the placeholder when no post is picked', () => {
    renderWithProviders(
      <PostScreen handle="studio" postLabel="Any post" comment={null} reply={null} />,
    );
    expect(screen.queryByTestId('builder-preview-picture')).not.toBeInTheDocument();
    expect(screen.queryByTestId('builder-preview-post-link')).not.toBeInTheDocument();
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
