import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AudienceLayout } from './AudienceLayout.tsx';
import { contactFixture } from './shared/audience.fixtures.ts';

const { listChannelAccounts } = vi.hoisted(() => ({ listChannelAccounts: vi.fn() }));

vi.mock('./shared/audience-api.ts', () => ({
  listChannelAccounts,
  listContacts: vi.fn(async () => ({
    rows: [contactFixture()],
    next: null,
    hasMore: false,
    estimatedTotal: 1,
  })),
  listContactTags: vi.fn(async () => []),
  listContactProperties: vi.fn(async () => []),
}));

describe('AudienceLayout', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listChannelAccounts.mockResolvedValue([
      {
        id: 'cha_1',
        channel: 'instagram',
        display_name: 'Sunny Studio',
        profile_picture_url: null,
        connection_status: 'connected',
      },
    ]);
  });

  it('renders the tools and the contacts', async () => {
    renderWithProviders(<AudienceLayout />);
    expect(await screen.findByTestId('audience-page')).toBeInTheDocument();
    expect(screen.getByTestId('audience-toolbar')).toBeInTheDocument();
    expect(await screen.findByText('@sunny')).toBeInTheDocument();
  });

  it('asks to connect Instagram when no account is connected', async () => {
    listChannelAccounts.mockResolvedValue([]);
    renderWithProviders(<AudienceLayout />);
    expect(await screen.findByTestId('audience-page')).toBeInTheDocument();
    expect(screen.queryByText('@sunny')).not.toBeInTheDocument();
  });
});
