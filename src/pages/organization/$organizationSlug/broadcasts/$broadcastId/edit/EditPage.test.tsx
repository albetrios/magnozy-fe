import type * as TanstackRouter from '@tanstack/react-router';
import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { broadcastFixture } from '../../shared/broadcasts.fixtures.ts';
import { EditPage } from './EditPage.tsx';

const { getBroadcast } = vi.hoisted(() => ({ getBroadcast: vi.fn() }));

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof TanstackRouter>();
  return {
    ...actual,
    useParams: () => ({ organizationSlug: 'acme', broadcastId: 'bc_1' }),
  };
});
vi.mock('../../shared/hooks/useEditorAccess/index.ts', () => ({
  useEditorAccess: () => ({
    canWrite: true,
    close: vi.fn(),
    organizationSlug: 'acme',
    searchString: '',
  }),
}));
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
vi.mock('../../shared/broadcasts-api.ts', () => ({
  getBroadcast,
  listSegments: vi.fn(async () => []),
  listContactTags: vi.fn(async () => []),
  countAudience: vi.fn(async () => ({
    matched: 1,
    can_receive_now: 1,
    skipped_in_automation: 0,
    is_counting: false,
  })),
}));

describe('EditPage', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    getBroadcast.mockReset();
  });

  it('opens the editor on the draft’s values', async () => {
    getBroadcast.mockResolvedValue(broadcastFixture({ name: 'Spring drop' }));
    renderWithProviders(<EditPage />);
    expect(await screen.findByTestId('broadcast-editor-name')).toHaveValue('Spring drop');
  });

  it('does not open a sent broadcast', async () => {
    getBroadcast.mockResolvedValue(broadcastFixture({ status: 'done' }));
    renderWithProviders(<EditPage />);
    await waitFor(() => expect(getBroadcast).toHaveBeenCalled());
    expect(screen.queryByTestId('broadcast-edit')).not.toBeInTheDocument();
  });
});
