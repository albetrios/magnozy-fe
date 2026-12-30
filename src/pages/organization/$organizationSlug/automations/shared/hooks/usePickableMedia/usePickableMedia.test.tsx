import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  STORY_LOOKUP_LIMIT,
  useMediaPreviews,
  usePickableMedia,
  usePickedMedia,
} from './usePickableMedia.ts';

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'studio' } }),
}));

/** A saved post as the reads return it; its picture's address says how fresh the link is. */
const post = (id: string, isLinkExpired = false) => ({
  id,
  kind: 'photo',
  picture: `https://cdn.example/${id}${isLinkExpired ? '-old' : ''}.jpg`,
  isLinkExpired,
});

const { byIds, mediaPage, storiesPage, refreshPosts } = vi.hoisted(() => ({
  byIds: vi.fn<(account: string, ids: readonly string[]) => Promise<unknown>>(),
  mediaPage: vi.fn<(account: string, after?: string) => Promise<unknown>>(),
  storiesPage: vi.fn<(account: string, after?: string) => Promise<unknown>>(),
  refreshPosts: vi.fn<(account: string, ids?: readonly string[]) => Promise<unknown>>(),
}));
vi.mock('../../account-media.ts', () => ({
  MEDIA_IDS_PER_READ: 50,
  listPickableMediaByIds: byIds,
  listPickableMediaPage: mediaPage,
  listPickableStoriesPage: storiesPage,
}));
vi.mock('../../../../shared/components/RefreshPostsButton/index.ts', () => ({
  refreshPosts,
}));

beforeEach(() => {
  for (const mock of [byIds, mediaPage, storiesPage, refreshPosts]) mock.mockReset();
  byIds.mockImplementation(async (_account, ids) => ids.map((id) => post(id)));
  refreshPosts.mockResolvedValue({ addedCount: 0 });
});

/** Long enough for an unwanted second request to have gone out. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

function Probe({ source, id }: { source: 'media' | 'stories'; id: string }) {
  const media = usePickedMedia(source, id);
  return <p data-testid="probe">{media?.picture ?? 'none'}</p>;
}

describe('usePickedMedia', () => {
  it('reads a picked post by its ID in one request, however far down the account', async () => {
    renderWithProviders(<Probe source="media" id="400" />);
    expect(await screen.findByText('https://cdn.example/400.jpg')).toBeInTheDocument();
    expect(byIds.mock.calls).toEqual([['cha_1', ['400']]]);
    expect(mediaPage).not.toHaveBeenCalled();
    expect(refreshPosts).not.toHaveBeenCalled();
  });

  it('reads nothing when nothing is picked, or what is picked is no Instagram ID', async () => {
    renderWithProviders(
      <>
        <Probe source="media" id="" />
        <Probe source="media" id="my-post" />
      </>,
    );
    for (const probe of await screen.findAllByTestId('probe')) {
      expect(probe).toHaveTextContent('none');
    }
    await settle();
    expect(byIds).not.toHaveBeenCalled();
    expect(storiesPage).not.toHaveBeenCalled();
  });

  it('looks for a picked story in the live stories, page after page', async () => {
    storiesPage.mockImplementation(async (_account, after) =>
      pageFrom(after ? Number(after.replace('after_', '')) : 0),
    );
    renderWithProviders(<Probe source="stories" id="45" />);
    expect(await screen.findByText('https://cdn.example/45.jpg')).toBeInTheDocument();
    expect(storiesPage).toHaveBeenCalledTimes(3);
    expect(byIds).not.toHaveBeenCalled();
  });

  it(`stops after ${STORY_LOOKUP_LIMIT} stories`, async () => {
    storiesPage.mockImplementation(async (_account, after) =>
      pageFrom(after ? Number(after.replace('after_', '')) : 0),
    );
    renderWithProviders(<Probe source="stories" id="9999" />);
    await waitFor(() =>
      expect(storiesPage).toHaveBeenCalledTimes(STORY_LOOKUP_LIMIT / 20),
    );
    await settle();
    expect(storiesPage).toHaveBeenCalledTimes(STORY_LOOKUP_LIMIT / 20);
  });
});

/** A page of 20 numbered from `start`, with a next cursor. */
function pageFrom(start: number) {
  return {
    rows: Array.from({ length: 20 }, (_, index) => post(String(start + index))),
    next: `after_${start + 20}`,
    hasMore: true,
  };
}

function PreviewProbe({ ids }: { ids: string[] }) {
  const previews = useMediaPreviews(ids);
  return (
    <p data-testid="previews">
      {ids.map((id) => previews.get(id)?.picture ?? 'none').join(',')}
    </p>
  );
}

describe('useMediaPreviews', () => {
  it('reads every row’s post in one request', async () => {
    renderWithProviders(<PreviewProbe ids={['45', '400', '2', '45']} />);
    await waitFor(() =>
      expect(screen.getByTestId('previews')).toHaveTextContent(
        '45.jpg,https://cdn.example/400.jpg,https://cdn.example/2.jpg',
      ),
    );
    expect(byIds.mock.calls).toEqual([['cha_1', ['2', '400', '45']]]);
  });

  it('names at most 50 posts in a request', async () => {
    const ids = Array.from({ length: 60 }, (_, index) => String(1000 + index));
    renderWithProviders(<PreviewProbe ids={ids} />);
    await waitFor(() =>
      expect(screen.getByTestId('previews')).not.toHaveTextContent('none'),
    );
    expect(byIds.mock.calls.map(([, some]) => some.length)).toEqual([50, 10]);
  });

  it('asks once, in the background, for a picture that ended and a post that is not saved', async () => {
    byIds.mockImplementationOnce(async () => [post('1'), post('2', true)]);
    renderWithProviders(<PreviewProbe ids={['1', '2', '3']} />);
    await waitFor(() =>
      expect(screen.getByTestId('previews')).toHaveTextContent(
        'https://cdn.example/1.jpg,https://cdn.example/2.jpg,https://cdn.example/3.jpg',
      ),
    );
    expect(refreshPosts.mock.calls).toEqual([['cha_1', ['2', '3']]]);
    expect(byIds).toHaveBeenCalledTimes(2);
  });

  it('keeps the icon for a post Instagram does not give, without asking again', async () => {
    byIds.mockImplementation(async () => [post('1')]);
    renderWithProviders(<PreviewProbe ids={['1', '3']} />);
    await waitFor(() => expect(byIds).toHaveBeenCalledTimes(2));
    await settle();
    expect(screen.getByTestId('previews')).toHaveTextContent('1.jpg,none');
    expect(refreshPosts).toHaveBeenCalledTimes(1);
  });

  it('stays quiet when the background request fails', async () => {
    byIds.mockImplementation(async () => [post('2', true)]);
    refreshPosts.mockRejectedValue(new Error('Instagram is down'));
    renderWithProviders(<PreviewProbe ids={['2']} />);
    await waitFor(() => expect(refreshPosts).toHaveBeenCalledTimes(1));
    await settle();
    expect(screen.getByTestId('previews')).toHaveTextContent('2-old.jpg');
    expect(screen.queryByText('Instagram is down')).not.toBeInTheDocument();
  });

  it('reads nothing when no automation listens to one post', async () => {
    renderWithProviders(<PreviewProbe ids={[]} />);
    await screen.findByTestId('previews');
    await settle();
    expect(byIds).not.toHaveBeenCalled();
  });
});

function ListProbe() {
  const list = usePickableMedia('media');
  return (
    <p data-testid="list">{list.rows.map((row) => row.picture ?? 'none').join(',')}</p>
  );
}

describe('usePickableMedia', () => {
  it('shows the saved page, and gets new links for the pictures that ended', async () => {
    const page = (rows: unknown[]) => ({ rows, next: null, hasMore: false });
    mediaPage.mockResolvedValueOnce(page([post('1', true), post('2')]));
    mediaPage.mockResolvedValue(page([post('1'), post('2')]));
    renderWithProviders(<ListProbe />);
    await waitFor(() =>
      expect(screen.getByTestId('list')).toHaveTextContent(
        'https://cdn.example/1.jpg,https://cdn.example/2.jpg',
      ),
    );
    expect(refreshPosts.mock.calls).toEqual([['cha_1', ['1']]]);
  });
});
