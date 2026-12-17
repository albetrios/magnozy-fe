import { fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { PickableMedia } from '../../../../shared/account-media.ts';
import { PostPicker } from './PostPicker.tsx';

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'studio' } }),
}));

const item = (id: string, kind: PickableMedia['kind']): PickableMedia => ({
  id,
  kind,
  picture: `https://cdn.example/${id}.jpg`,
  caption: `Caption ${id}`,
  videoUrl: null,
  permalink: `https://www.instagram.com/p/${id}/`,
  publishedAt: '2026-12-01T10:00:00Z',
  likes: 12,
  comments: 3,
  isVideo: kind === 'reel',
});

vi.mock('../../../../shared/account-media.ts', () => ({
  listPickableMediaPage: vi.fn(async () => ({
    rows: [
      item('17890001', 'carousel'),
      item('17890002', 'reel'),
      item('17890003', 'photo'),
    ],
    next: null,
    hasMore: false,
  })),
  listPickableStoriesPage: vi.fn(async () => ({
    rows: [item('story1', 'story')],
    next: null,
    hasMore: false,
  })),
}));

describe('PostPicker', () => {
  it('shows real pictures, filters the grid and picks a post', async () => {
    const onChange = vi.fn();
    renderWithProviders(<PostPicker value="" onChange={onChange} />);
    fireEvent.click(await screen.findByRole('radio', { name: 'Reel 1' }));
    expect(onChange).toHaveBeenCalledWith('17890002');
    expect(
      document.querySelector('img[src="https://cdn.example/17890001.jpg"]'),
    ).not.toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Reels' }));
    expect(screen.queryByRole('radio', { name: 'Post 1' })).not.toBeInTheDocument();
  });

  it('puts the picked post on top and marks it again in the list', async () => {
    renderWithProviders(<PostPicker value="17890003" onChange={() => {}} />);
    const top = await screen.findByTestId('builder-post-picked');
    expect(await within(top).findByRole('radio', { name: 'Post 2' })).toBeChecked();
    expect(screen.getAllByRole('radio', { name: 'Post 2' })).toHaveLength(2);
  });

  it('lists live stories for the story picker', async () => {
    renderWithProviders(<PostPicker value="" onChange={() => {}} source="stories" />);
    expect(await screen.findByRole('radio', { name: 'Story 1' })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Reels' })).not.toBeInTheDocument();
  });
});
