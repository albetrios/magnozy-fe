import { fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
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

/** One page of posts; `next` is the cursor of the page after it, if any. */
const pageOf = (rows: unknown[], next: string | null = null) => ({
  rows,
  next,
  hasMore: next !== null,
});

/** A promise answered by hand, for a request that is still out. */
function pending() {
  let answer: (value: unknown) => void = () => {};
  const promise = new Promise<unknown>((resolve) => {
    answer = resolve;
  });
  return { promise, answer };
}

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

  it.each([
    ['is still out', () => new Promise(() => {})],
    ['failed', () => Promise.reject(new Error('offline'))],
  ])(
    'shows a tile loaded in the picker at once, while its own read %s',
    async (_, read) => {
      mediaPage.mockResolvedValue(pageOf([post('1'), post('2')]));
      byIds.mockImplementation(read);
      renderWithProviders(
        <>
          <ListProbe />
          <TypedProbe />
        </>,
      );
      await waitFor(() => expect(screen.getByTestId('list')).toHaveTextContent('2.jpg'));
      type('2');
      expect(screen.getByTestId('probe')).toHaveTextContent('https://cdn.example/2.jpg');
      await waitFor(() => expect(byIds).toHaveBeenCalledTimes(1));
      await settle();
      expect(screen.getByTestId('probe')).toHaveTextContent('https://cdn.example/2.jpg');
    },
  );

  it('looks a typed ID up once it has stopped changing, and a saved one at once', async () => {
    renderWithProviders(<TypedProbe saved="9" />);
    await screen.findByTestId('probe');
    expect(byIds.mock.calls).toEqual([['cha_1', ['9']]]);

    byIds.mockResolvedValueOnce([]); // not saved yet: Instagram is asked too
    for (const typed of ['1', '17', '178']) {
      type(typed);
      await settle();
    }
    expect(byIds).toHaveBeenCalledTimes(1);
    expect(await screen.findByText('https://cdn.example/178.jpg')).toBeInTheDocument();
    expect(byIds.mock.calls.slice(1)).toEqual([
      ['cha_1', ['178']],
      ['cha_1', ['178']],
    ]);
    expect(refreshPosts.mock.calls).toEqual([['cha_1', ['178']]]);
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

/** The picked post of an ID field that is typed in. */
function TypedProbe({ saved = '' }: { saved?: string }) {
  const [id, setId] = useState(saved);
  return (
    <>
      <input aria-label="Post ID" value={id} onChange={(e) => setId(e.target.value)} />
      <Probe source="media" id={id} />
    </>
  );
}

const type = (id: string) =>
  fireEvent.change(screen.getByLabelText('Post ID'), { target: { value: id } });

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
    // Only the posts asked for are read again.
    expect(byIds.mock.calls).toEqual([
      ['cha_1', ['1', '2', '3']],
      ['cha_1', ['2', '3']],
    ]);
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

  it('asks again for a post whose request failed, only when the screen opens again', async () => {
    byIds.mockResolvedValueOnce([post('2', true)]);
    refreshPosts.mockRejectedValueOnce(new Error('offline'));
    const first = renderWithProviders(<PreviewProbe ids={['2']} />);
    await waitFor(() => expect(refreshPosts).toHaveBeenCalledTimes(1));
    await settle();
    expect(refreshPosts).toHaveBeenCalledTimes(1);
    first.unmount();

    byIds.mockResolvedValueOnce([post('2', true)]);
    renderWithProviders(<PreviewProbe ids={['2']} />, { queryClient: first.queryClient });
    expect(await screen.findByText('https://cdn.example/2.jpg')).toBeInTheDocument();
    expect(refreshPosts).toHaveBeenCalledTimes(2);
  });

  it('shows the groups that worked when another group of posts failed', async () => {
    const ids = Array.from({ length: 60 }, (_, index) => String(1000 + index));
    byIds.mockImplementation(async (_account, some) =>
      some.map((id) => post(id, !refreshed.has(id))),
    );
    const refreshed = new Set<string>();
    refreshPosts.mockImplementation(async (_account, some = []) => {
      if (some.includes('1059')) throw new Error('Instagram is down');
      for (const id of some) refreshed.add(id);
    });
    renderWithProviders(<PreviewProbe ids={ids} />);
    await waitFor(() =>
      expect(screen.getByTestId('previews')).toHaveTextContent('/1000.jpg'),
    );
    expect(screen.getByTestId('previews')).toHaveTextContent('/1049.jpg');
    expect(screen.getByTestId('previews')).toHaveTextContent('/1059-old.jpg');
    await settle();
    const asked = refreshPosts.mock.calls.length;
    // The failed group may go along once more with the change the other one made, then it rests.
    expect(asked).toBeLessThanOrEqual(3);
    await settle();
    expect(refreshPosts).toHaveBeenCalledTimes(asked);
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
    <>
      <p data-testid="list">{list.rows.map((row) => row.picture ?? 'none').join(',')}</p>
      <button type="button" onClick={list.fetchNextPage}>
        More
      </button>
    </>
  );
}

describe('usePickableMedia', () => {
  it('gets new links for the pictures that ended, without reading the list again', async () => {
    mediaPage.mockResolvedValueOnce(pageOf([post('1', true), post('2')], 'after_2'));
    mediaPage.mockResolvedValue(pageOf([post('3', true), post('4', true)]));
    byIds.mockImplementation(async (_account, ids) =>
      ids.filter((id) => id !== '4').map((id) => post(id)),
    );
    renderWithProviders(<ListProbe />);
    await waitFor(() =>
      expect(screen.getByTestId('list')).toHaveTextContent(
        'https://cdn.example/1.jpg,https://cdn.example/2.jpg',
      ),
    );
    fireEvent.click(screen.getByText('More'));
    // Post 4 did not come back: it is gone from Instagram, and from the list.
    await waitFor(() =>
      expect(screen.getByTestId('list').textContent).toBe(
        [1, 2, 3].map((id) => `https://cdn.example/${id}.jpg`).join(','),
      ),
    );
    await settle();
    expect(mediaPage.mock.calls).toEqual([
      ['cha_1', undefined],
      ['cha_1', 'after_2'],
    ]);
    expect(refreshPosts.mock.calls).toEqual([
      ['cha_1', ['1']],
      ['cha_1', ['3', '4']],
    ]);
    expect(byIds.mock.calls).toEqual(refreshPosts.mock.calls);
  });

  it('keeps the new links when the next page was still loading', async () => {
    const refresh = pending();
    const nextPage = pending();
    refreshPosts.mockReturnValue(refresh.promise);
    mediaPage.mockResolvedValueOnce(pageOf([post('1', true)], 'after_1'));
    mediaPage.mockReturnValueOnce(nextPage.promise);
    renderWithProviders(<ListProbe />);
    await waitFor(() => expect(refreshPosts).toHaveBeenCalledTimes(1));
    fireEvent.click(screen.getByText('More'));
    await waitFor(() => expect(mediaPage).toHaveBeenCalledTimes(2));
    refresh.answer({ addedCount: 0 });
    await waitFor(() => expect(byIds).toHaveBeenCalledTimes(1));
    await settle();
    nextPage.answer(pageOf([post('2')]));
    await waitFor(() =>
      expect(screen.getByTestId('list').textContent).toBe(
        'https://cdn.example/1.jpg,https://cdn.example/2.jpg',
      ),
    );
    expect(mediaPage).toHaveBeenCalledTimes(2);
  });

  it('puts a new link in the by-ID reads too, and makes no list nobody opened', async () => {
    byIds.mockResolvedValueOnce([post('1', true)]);
    const { queryClient } = renderWithProviders(<PreviewProbe ids={['1']} />);
    expect(await screen.findByText('https://cdn.example/1.jpg')).toBeInTheDocument();
    const list = queryClient.getQueryCache().find({
      queryKey: ['automations', 'media', 'media', 'cha_1'],
    });
    expect(list).toBeUndefined();
  });
});
