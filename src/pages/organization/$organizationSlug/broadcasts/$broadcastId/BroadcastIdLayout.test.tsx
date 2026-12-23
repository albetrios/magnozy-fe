import { QueryClient } from '@tanstack/react-query';
import type * as TanstackRouter from '@tanstack/react-router';
import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { broadcastFixture } from '../shared/broadcasts.fixtures.ts';
import type { Broadcast } from '../shared/broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../shared/broadcasts-query-keys.ts';
import { BroadcastIdLayout } from './BroadcastIdLayout.tsx';

const { getBroadcast, navigate } = vi.hoisted(() => ({
  getBroadcast: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof TanstackRouter>();
  return {
    ...actual,
    useChildMatches: () => [],
    useParams: () => ({ organizationSlug: 'acme', broadcastId: 'bc_1' }),
    useRouter: () => ({ ...actual.useRouter(), navigate }),
  };
});
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => [
    {
      id: 'cha_paused',
      handle: 'moon',
      status: 'connected',
      connectionId: 'chc_1',
      pictureUrl: null,
      isPaused: true,
    },
    {
      id: 'cha_1',
      handle: 'sunny',
      status: 'connected',
      connectionId: 'chc_1',
      pictureUrl: null,
    },
  ]),
}));
vi.mock('../shared/broadcasts-api.ts', () => ({
  getBroadcast,
  listBroadcastRecipients: vi.fn(async () => []),
}));

describe('BroadcastIdLayout', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    navigate.mockReset();
  });

  /** The next read, held until the returned function answers it. */
  function holdRead() {
    const read = Promise.withResolvers<Broadcast>();
    getBroadcast.mockReturnValue(read.promise);
    return read.resolve;
  }

  /** The report over a cached `bc_1` in `status`, still fresh for the app's default. */
  function renderCached(status: Broadcast['status']) {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false, staleTime: 300_000 } },
    });
    queryClient.setQueryData(
      broadcastsQueryKeys.one('org_1', 'bc_1'),
      broadcastFixture({ status }),
    );
    renderWithProviders(<BroadcastIdLayout />, { queryClient });
  }

  it('opens the report of one that started since it was cached as scheduled', async () => {
    const answer = holdRead();
    renderCached('scheduled');
    expect(await screen.findByTestId('broadcast-report')).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
    answer(broadcastFixture({ status: 'sending' }));
    expect(await screen.findByTestId('broadcast-report-funnel')).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('draws a cached report at once, and returns to the list when it was cancelled since', async () => {
    const answer = holdRead();
    renderCached('sending');
    expect(await screen.findByTestId('broadcast-report-funnel')).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
    answer(broadcastFixture({ status: 'cancelled' }));
    await waitFor(() => expect(navigate).toHaveBeenCalled());
  });

  it('opens the report of a sent broadcast', async () => {
    getBroadcast.mockResolvedValue(
      broadcastFixture({ status: 'done', name: 'Spring drop' }),
    );
    renderWithProviders(<BroadcastIdLayout />);
    expect(await screen.findByTestId('broadcast-report')).toBeInTheDocument();
    expect(await screen.findByTestId('broadcast-report-funnel')).toBeInTheDocument();
  });

  it('opens the report of one waiting for chats, with who still waits (#21)', async () => {
    getBroadcast.mockResolvedValue(
      broadcastFixture({
        status: 'waiting_for_chats',
        started_at: '2026-12-12T04:30:00.000Z',
        numbers: {
          matched: 6,
          sent: 2,
          unconfirmed: 0,
          skipped: 0,
          failed: 0,
          replies: 0,
          taps: 0,
        },
      }),
    );
    renderWithProviders(<BroadcastIdLayout />);
    const sent = await screen.findByTestId('broadcast-report-tile-sent');
    expect(sent).toHaveTextContent('2');
    expect(sent).toHaveTextContent('4 still waiting');
    expect(screen.getByTestId('broadcast-report')).toHaveTextContent('Started');
  });

  it("says why Instagram stopped it, unless the broadcast's own account is paused (bug 26)", async () => {
    const stopped = {
      status: 'sending',
      sending_stop: { reason: 'something_new', stop_until: null },
    } as const;
    getBroadcast.mockResolvedValue(broadcastFixture(stopped));
    const { unmount } = renderWithProviders(<BroadcastIdLayout />);
    expect(await screen.findByTestId('broadcasts-hold')).toHaveTextContent(
      'Instagram stopped sending for @sunny.',
    );
    expect(screen.getByText('On hold')).toBeInTheDocument();
    unmount();

    getBroadcast.mockResolvedValue(
      broadcastFixture({ ...stopped, channel_account_id: 'cha_paused' }),
    );
    renderWithProviders(<BroadcastIdLayout />);
    expect(await screen.findByText(/From @moon/)).toBeInTheDocument();
    expect(screen.queryByTestId('broadcasts-hold')).not.toBeInTheDocument();
    expect(screen.queryByText('On hold')).not.toBeInTheDocument();
  });

  it('has none for a scheduled or cancelled one', async () => {
    for (const status of ['scheduled', 'cancelled'] as const) {
      getBroadcast.mockResolvedValue(broadcastFixture({ status }));
      const { unmount } = renderWithProviders(<BroadcastIdLayout />);
      await waitFor(() =>
        expect(screen.queryByTestId('broadcast-report')).not.toBeInTheDocument(),
      );
      unmount();
    }
  });
});
