import type * as TanstackRouter from '@tanstack/react-router';
import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { broadcastFixture } from '../shared/broadcasts.fixtures.ts';
import { BroadcastIdLayout } from './BroadcastIdLayout.tsx';

const { getBroadcast } = vi.hoisted(() => ({ getBroadcast: vi.fn() }));

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof TanstackRouter>();
  return {
    ...actual,
    useChildMatches: () => [],
    useParams: () => ({ organizationSlug: 'acme', broadcastId: 'bc_1' }),
  };
});
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => [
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
        numbers: { matched: 6, sent: 2, skipped: 0, failed: 0, replies: 0, taps: 0 },
      }),
    );
    renderWithProviders(<BroadcastIdLayout />);
    const sent = await screen.findByTestId('broadcast-report-tile-sent');
    expect(sent).toHaveTextContent('2');
    expect(sent).toHaveTextContent('4 still waiting');
    expect(screen.getByTestId('broadcast-report')).toHaveTextContent('Started');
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
