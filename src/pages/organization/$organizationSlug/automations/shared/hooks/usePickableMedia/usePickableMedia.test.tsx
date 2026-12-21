import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import {
  MEDIA_PREVIEW_ROW_LIMIT,
  useMediaPreviews,
  usePickedMedia,
} from './usePickableMedia.ts';

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'studio' } }),
}));

const listPickableMediaPage = vi.hoisted(() =>
  vi.fn(async (_account?: string, _after?: string): Promise<unknown> => ({
    rows: [{ id: '42', kind: 'photo', picture: 'https://cdn.example/42.jpg' }],
    next: null,
    hasMore: false,
  })),
);
vi.mock('../../account-media.ts', () => ({
  listPickableMediaPage,
  listPickableStoriesPage: vi.fn(),
}));

function Probe({ id }: { id: string }) {
  const media = usePickedMedia('media', id);
  return <p data-testid="probe">{media?.picture ?? 'none'}</p>;
}

describe('usePickedMedia', () => {
  it('finds the picked post in the picker pages', async () => {
    renderWithProviders(<Probe id="42" />);
    expect(await screen.findByText('https://cdn.example/42.jpg')).toBeInTheDocument();
  });

  it('reads older pages until a picked post far down the account is found', async () => {
    listPickableMediaPage.mockReset();
    listPickableMediaPage.mockImplementation(async (_account, after) =>
      pageFrom(after ? Number(after.replace('after_', '')) : 0),
    );
    renderWithProviders(<Probe id="150" />);
    expect(await screen.findByText('https://cdn.example/150.jpg')).toBeInTheDocument();
    expect(listPickableMediaPage).toHaveBeenCalledTimes(8);
  });

  it('reads nothing when nothing is picked', async () => {
    listPickableMediaPage.mockClear();
    renderWithProviders(<Probe id="" />);
    expect(await screen.findByTestId('probe')).toHaveTextContent('none');
    expect(listPickableMediaPage).not.toHaveBeenCalled();
  });
});

/** A page of 20 posts numbered from `start`, with a next cursor while more remain. */
function pageFrom(start: number, hasMore = true) {
  return {
    rows: Array.from({ length: 20 }, (_, index) => ({
      id: String(start + index),
      kind: 'photo',
      picture: `https://cdn.example/${start + index}.jpg`,
    })),
    next: hasMore ? `after_${start + 20}` : null,
    hasMore,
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
  it('reads older pages until the listed post is found', async () => {
    listPickableMediaPage.mockReset();
    listPickableMediaPage.mockImplementation(async (_account, after) =>
      pageFrom(after ? Number(after.replace('after_', '')) : 0),
    );
    renderWithProviders(<PreviewProbe ids={['45']} />);
    expect(await screen.findByText('https://cdn.example/45.jpg')).toBeInTheDocument();
    expect(listPickableMediaPage).toHaveBeenCalledTimes(3);
  });

  it(`stops after ${MEDIA_PREVIEW_ROW_LIMIT} posts when the post is older`, async () => {
    listPickableMediaPage.mockReset();
    listPickableMediaPage.mockImplementation(async (_account, after) =>
      pageFrom(after ? Number(after.replace('after_', '')) : 0),
    );
    renderWithProviders(<PreviewProbe ids={['999']} />);
    await waitFor(() =>
      expect(listPickableMediaPage).toHaveBeenCalledTimes(MEDIA_PREVIEW_ROW_LIMIT / 20),
    );
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(listPickableMediaPage).toHaveBeenCalledTimes(MEDIA_PREVIEW_ROW_LIMIT / 20);
    expect(screen.getByTestId('previews')).toHaveTextContent('none');
  });

  it('reads nothing when no automation listens to one post', async () => {
    listPickableMediaPage.mockClear();
    renderWithProviders(<PreviewProbe ids={[]} />);
    await screen.findByTestId('previews');
    expect(listPickableMediaPage).not.toHaveBeenCalled();
  });
});
