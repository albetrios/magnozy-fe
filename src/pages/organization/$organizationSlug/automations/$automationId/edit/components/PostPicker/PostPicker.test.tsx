import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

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
  isLinkExpired: false,
});

const { post } = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/core/http/api.ts', () => ({ api: { post } }));

const listPickableMediaPage = vi.hoisted(() => vi.fn());
vi.mock('../../../../shared/account-media.ts', () => ({
  MEDIA_IDS_PER_READ: 50,
  listPickableMediaPage,
  listPickableMediaByIds: vi.fn(async (_account: string, ids: string[]) =>
    ids.map((id) => item(id, 'photo')),
  ),
  listPickableStoriesPage: vi.fn(async () => ({
    rows: [item('story1', 'story')],
    next: null,
    hasMore: false,
  })),
}));

const savedPosts = [
  item('17890001', 'carousel'),
  item('17890002', 'reel'),
  item('17890003', 'photo'),
];
const page = (rows: PickableMedia[]) => ({ rows, next: null, hasMore: false });

beforeEach(() => {
  post.mockReset();
  listPickableMediaPage.mockReset();
  listPickableMediaPage.mockResolvedValue(page(savedPosts));
});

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
    // Stories are read live: there is nothing to refresh.
    expect(screen.queryByTestId('refresh-posts')).not.toBeInTheDocument();
  });

  it('opens with the saved posts and asks Instagram only when Refresh is pressed', async () => {
    renderWithProviders(<PostPicker value="" onChange={() => {}} />);
    await screen.findByRole('radio', { name: 'Reel 1' });
    expect(post).not.toHaveBeenCalled();
    expect(screen.getByTestId('refresh-posts-hint')).toHaveTextContent(/Just posted\?/);

    post.mockResolvedValue({ data: { added_count: 1 } });
    listPickableMediaPage.mockResolvedValue(
      page([item('17890009', 'photo'), ...savedPosts]),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Refresh posts from Instagram' }));

    await waitFor(() =>
      expect(
        document.querySelector('img[src="https://cdn.example/17890009.jpg"]'),
      ).not.toBeNull(),
    );
    expect(post).toHaveBeenCalledTimes(1);
  });

  it('gives a picture whose link failed another chance once it has a new link', async () => {
    listPickableMediaPage.mockResolvedValueOnce(
      page([
        {
          ...savedPosts[2]!,
          picture: 'https://cdn.example/ended.jpg',
          isLinkExpired: true,
        },
      ]),
    );
    post.mockResolvedValue({ data: { added_count: 0 } });
    renderWithProviders(<PostPicker value="" onChange={() => {}} />);
    await waitFor(() =>
      expect(
        document.querySelector('img[src="https://cdn.example/17890003.jpg"]'),
      ).not.toBeNull(),
    );
    expect(post).toHaveBeenCalledWith(
      '/app/social/instagram/accounts/{channel_account_id}/media/refresh',
      {
        params: { channel_account_id: 'cha_1' },
        body: { instagram_media_ids: ['17890003'] },
      },
    );
  });
});
