import type * as TanstackRouter from '@tanstack/react-router';
import { screen } from '@testing-library/react';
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
});
