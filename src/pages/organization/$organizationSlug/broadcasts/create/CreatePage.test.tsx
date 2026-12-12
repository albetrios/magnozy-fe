import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CreatePage } from './CreatePage.tsx';

vi.mock('../shared/hooks/useEditorAccess/index.ts', () => ({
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
vi.mock('../shared/broadcasts-api.ts', () => ({
  listSegments: vi.fn(async () => []),
  listContactTags: vi.fn(async () => []),
  countAudience: vi.fn(async () => ({
    matched: 4,
    can_receive_now: 3,
    skipped_in_automation: 0,
    is_counting: false,
  })),
}));

describe('CreatePage', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('opens the editor on the blank values', async () => {
    renderWithProviders(<CreatePage />);
    expect(await screen.findByTestId('broadcast-editor-name')).toHaveValue('');
    expect(screen.getByTestId('broadcast-editor-audience-whole')).toBeChecked();
    expect(screen.getByTestId('broadcast-editor-timing-now')).toBeChecked();
  });
});
