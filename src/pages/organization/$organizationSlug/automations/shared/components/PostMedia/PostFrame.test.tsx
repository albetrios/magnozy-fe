import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PostFrame } from './PostFrame.tsx';

const reel = {
  picture: 'https://cdn.example/r.jpg',
  videoUrl: 'https://cdn.example/r.mp4',
};

describe('PostFrame', () => {
  it('draws the still in a square, fit and centred', () => {
    render(<PostFrame media={reel} pictureTestId="picture" />);
    const picture = screen.getByTestId('picture');
    expect(picture).toHaveClass('size-full', 'object-contain');
    expect(picture.parentElement).toHaveClass(
      'aspect-square',
      'items-center',
      'justify-center',
    );
    expect(document.querySelector('video')).toBeNull();
  });

  it('plays the video in place of the still only while playing — muted, inline', () => {
    render(<PostFrame media={reel} playing videoTestId="video" />);
    const video = screen.getByTestId('video');
    expect(video).toHaveAttribute('src', reel.videoUrl);
    expect(video).toHaveAttribute('poster', reel.picture);
    expect(video).toHaveProperty('muted', true);
    expect(video).toHaveAttribute('playsinline');
    expect(video).toHaveClass('object-contain');
  });

  it('shows the fallback when the picture fails, and tries a new post’s picture', () => {
    const { rerender } = render(
      <PostFrame media={reel} pictureTestId="picture" fallback={<i>none</i>} />,
    );
    fireEvent.error(screen.getByTestId('picture'));
    expect(screen.getByText('none')).toBeInTheDocument();
    rerender(
      <PostFrame
        media={{ picture: 'https://cdn.example/other.jpg', videoUrl: null }}
        pictureTestId="picture"
        fallback={<i>none</i>}
      />,
    );
    expect(screen.getByTestId('picture')).toHaveAttribute(
      'src',
      'https://cdn.example/other.jpg',
    );
  });
});
