import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BroadcastsLayout } from './BroadcastsLayout.tsx';
import { broadcastFixture } from './shared/broadcasts.fixtures.ts';

const account = {
  id: 'cha_1',
  handle: 'sunny',
  status: 'connected',
  connectionId: 'chc_1',
  pictureUrl: null,
  isPaused: false,
};

const { listChannelAccounts, listBroadcasts } = vi.hoisted(() => ({
  listChannelAccounts: vi.fn(),
  listBroadcasts: vi.fn(),
}));

vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));
vi.mock('./shared/broadcasts-api.ts', () => ({
  listBroadcasts,
  listSegments: vi.fn(async () => []),
}));

describe('BroadcastsLayout', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listChannelAccounts.mockResolvedValue([account]);
    listBroadcasts.mockResolvedValue({
      rows: [broadcastFixture(), broadcastFixture({ id: 'bc_2', status: 'done' })],
      next: null,
      hasMore: false,
      estimatedTotal: 2,
    });
  });

  it('renders the hero, the tools and a card per broadcast', async () => {
    renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcasts-page')).toBeInTheDocument();
    expect(screen.getByTestId('broadcasts-toolbar')).toBeInTheDocument();
    expect(await screen.findByTestId('broadcast-card-bc_1')).toBeInTheDocument();
    expect(screen.getByTestId('broadcast-card-bc_2')).toHaveAttribute(
      'data-status',
      'done',
    );
  });

  it('shows the empty state when there are none', async () => {
    listBroadcasts.mockResolvedValue({
      rows: [],
      next: null,
      hasMore: false,
      estimatedTotal: 0,
    });
    renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcasts-page')).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-list')).not.toBeInTheDocument();
  });

  it('names a paused account under the hero, and says nothing while it is live', async () => {
    listChannelAccounts.mockResolvedValue([{ ...account, isPaused: true }]);
    const { unmount } = renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcasts-paused')).toHaveTextContent(
      '@sunny is paused, so no broadcast goes out from it.',
    );
    unmount();

    listChannelAccounts.mockResolvedValue([account]);
    renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcast-card-bc_1')).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-paused')).not.toBeInTheDocument();
  });
});
