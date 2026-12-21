import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '@/shared/auth/types.ts';
import type * as Notify from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AudienceLayout } from './AudienceLayout.tsx';
import { contactFixture } from './shared/audience.fixtures.ts';
import type * as AudienceSegments from './shared/audience-segments.ts';

const { listChannelAccounts, notifyInfo, startContactExport } = vi.hoisted(() => ({
  listChannelAccounts: vi.fn(),
  notifyInfo: vi.fn(),
  // The export never answers here: the test only asks whether it started.
  startContactExport: vi.fn(() => new Promise(() => undefined)),
}));

vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));
vi.mock('@/shared/notify/index.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof Notify>();
  return { ...actual, notify: { ...actual.notify, info: notifyInfo } };
});
vi.mock('./shared/audience-api.ts', () => ({
  listContacts: vi.fn(async () => ({
    rows: [contactFixture()],
    next: null,
    hasMore: false,
    estimatedTotal: 1,
  })),
  listContactTags: vi.fn(async () => []),
  listContactProperties: vi.fn(async () => []),
  startContactExport,
}));
vi.mock('./shared/audience-segments.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof AudienceSegments>()),
  listAudienceSegments: vi.fn(async () => []),
}));

const USER = { id: 'usr_1', email: 'u@e.com', role: 'user' } as AuthUser;

describe('AudienceLayout', () => {
  beforeEach(() => {
    notifyInfo.mockClear();
    startContactExport.mockClear();
    useAuthStore.setState({ user: USER });
    useOrganizationStore.setState({
      organizationId: 'org_1',
      organizationSlug: 'acme',
      permissions: ['contact:read', 'contact:update'],
    });
    listChannelAccounts.mockResolvedValue([
      {
        id: 'cha_1',
        handle: 'Sunny Studio',
        status: 'connected',
        connectionId: 'chc_1',
        pictureUrl: null,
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

  it('explains instead of exporting for an Editor or a Viewer (#53)', async () => {
    renderWithProviders(<AudienceLayout />);
    fireEvent.click(await screen.findByTestId('audience-export'));
    expect(notifyInfo).toHaveBeenCalledWith(
      'Only owners and admins can export contacts.',
    );
    expect(startContactExport).not.toHaveBeenCalled();
  });

  it('exports for an Owner or an Admin (#53)', async () => {
    useOrganizationStore.setState({
      permissions: ['contact:read', 'contact:update', 'contact:export'],
    });
    renderWithProviders(<AudienceLayout />);
    await screen.findByText('@sunny');
    fireEvent.click(screen.getByTestId('audience-export'));
    await vi.waitFor(() => expect(startContactExport).toHaveBeenCalledTimes(1));
    expect(notifyInfo).not.toHaveBeenCalled();
  });
});
