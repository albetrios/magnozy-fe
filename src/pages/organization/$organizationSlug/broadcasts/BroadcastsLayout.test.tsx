import { QueryClient } from '@tanstack/react-query';
import { act, fireEvent, screen } from '@testing-library/react';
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

const { listChannelAccounts, listBroadcasts, can } = vi.hoisted(() => ({
  listChannelAccounts: vi.fn(),
  listBroadcasts: vi.fn(),
  can: { write: true },
}));

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => can.write }));

vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));
vi.mock('./shared/broadcasts-api.ts', () => ({
  listBroadcasts,
  listSegments: vi.fn(async () => []),
}));

describe('BroadcastsLayout', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    can.write = true;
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
      '@sunny is paused, so no broadcast goes out from it. Resume it in Settings › Connected accounts to send again.',
    );
    unmount();

    listChannelAccounts.mockResolvedValue([account]);
    renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcast-card-bc_1')).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-paused')).not.toBeInTheDocument();
  });

  it('tells a viewer the account is paused, without how to resume it', async () => {
    can.write = false;
    listChannelAccounts.mockResolvedValue([{ ...account, isPaused: true }]);
    renderWithProviders(<BroadcastsLayout />);
    const notice = await screen.findByTestId('broadcasts-paused');
    expect(notice).toHaveTextContent(
      '@sunny is paused, so no broadcast goes out from it.',
    );
    expect(notice).not.toHaveTextContent('Resume it');
  });

  it('says why Instagram stopped the sending, but only the pause while paused (bug 26)', async () => {
    listBroadcasts.mockResolvedValue({
      rows: [
        broadcastFixture({
          status: 'sending',
          sending_stop: { reason: 'access_off', stop_until: null },
        }),
      ],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    const { unmount } = renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcasts-hold')).toHaveTextContent(
      'Allow access to messages turned off for @sunny',
    );
    expect((await screen.findAllByText('On hold')).length).toBeGreaterThan(0);
    unmount();

    listChannelAccounts.mockResolvedValue([{ ...account, isPaused: true }]);
    renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcast-card-bc_1')).toBeInTheDocument();
    expect(screen.getByTestId('broadcasts-paused')).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-hold')).not.toBeInTheDocument();
    expect(screen.queryByText('On hold')).not.toBeInTheDocument();
  });

  it('shows no stop note while the sending runs', async () => {
    listBroadcasts.mockResolvedValue({
      rows: [broadcastFixture({ status: 'sending' })],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    renderWithProviders(<BroadcastsLayout />);
    expect(await screen.findByTestId('broadcast-card-bc_1')).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-hold')).not.toBeInTheDocument();
  });

  it('words the cancel confirm for the row as the list has it now', async () => {
    const page = (status: 'scheduled' | 'sending') => ({
      rows: [broadcastFixture({ status, scheduled_at: '2027-06-01T10:00:00.000Z' })],
      next: null,
      hasMore: false,
      estimatedTotal: 1,
    });
    listBroadcasts.mockResolvedValue(page('scheduled'));
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    renderWithProviders(<BroadcastsLayout />, { queryClient });
    fireEvent.click(await screen.findByTestId('broadcast-cancel-bc_1'));
    const dialog = await screen.findByTestId('broadcasts-cancel-dialog');
    expect(dialog).toHaveTextContent("It won't go out.");

    // It starts sending while the confirm is open: the next read says so.
    listBroadcasts.mockResolvedValue(page('sending'));
    await act(() => queryClient.invalidateQueries());
    expect(
      await screen.findByText('People who already got it keep it. Nobody else gets it.'),
    ).toBeInTheDocument();
  });
});
