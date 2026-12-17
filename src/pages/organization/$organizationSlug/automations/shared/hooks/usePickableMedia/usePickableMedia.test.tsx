import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { usePickedMedia } from './usePickableMedia.ts';

vi.mock('@/shared/hooks/useChannelAccounts/index.ts', () => ({
  useChannelAccounts: () => ({ current: { id: 'cha_1', handle: 'studio' } }),
}));

const listPickableMediaPage = vi.hoisted(() =>
  vi.fn(async () => ({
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

  it('reads nothing when nothing is picked', async () => {
    listPickableMediaPage.mockClear();
    renderWithProviders(<Probe id="" />);
    expect(await screen.findByTestId('probe')).toHaveTextContent('none');
    expect(listPickableMediaPage).not.toHaveBeenCalled();
  });
});
