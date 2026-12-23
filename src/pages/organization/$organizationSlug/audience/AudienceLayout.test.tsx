import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '@/shared/auth/types.ts';
import type * as Notify from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AudienceLayout } from './AudienceLayout.tsx';
import { contactFixture, tagFixture } from './shared/audience.fixtures.ts';
import { listContacts, listContactTags } from './shared/audience-api.ts';
import type * as AudienceSegments from './shared/audience-segments.ts';
import { listAudienceSegments } from './shared/audience-segments.ts';

const { listChannelAccounts, notifyInfo, startContactExport } = vi.hoisted(() => ({
  listChannelAccounts: vi.fn(),
  notifyInfo: vi.fn(),
  // The export never answers here: the test only asks whether it started.
  startContactExport: vi.fn(() => new Promise(() => undefined)),
}));

vi.mock('@/shared/api/channel-accounts-api.ts', () => ({ listChannelAccounts }));
// Desktop: the table's own row selection shows (phones use Select mode instead).
vi.mock('@/shared/hooks/useViewportTier/index.ts', () => ({
  useViewportTier: () => 'desktop',
}));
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
    vi.mocked(listContactTags).mockResolvedValue([]);
    vi.mocked(listAudienceSegments).mockResolvedValue([]);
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
      {
        // One toast however often it is tapped: a repeat replaces it.
        id: 'audience-export-owners-only',
      },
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

  it('reads the list again when the picked segment is picked again on a new day (#50, bug 8)', async () => {
    vi.mocked(listAudienceSegments).mockResolvedValue([
      { id: 'seg_today', name: 'New today', rules: [{ kind: 'firstSeen', days: 1 }] },
    ]);
    const answer = (username: string, estimatedTotal: number) =>
      vi.mocked(listContacts).mockImplementation(async (_account, query) => ({
        rows: [contactFixture({ username: query.conditions ? username : 'everyone' })],
        next: null,
        hasMore: false,
        estimatedTotal: query.conditions ? estimatedTotal : 30,
      }));
    answer('yesterday', 14);
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.parse('2026-12-21T20:00:00.000Z'));
    try {
      renderWithProviders(<AudienceLayout />);
      // The first list is in: the menu is the account's own now.
      await screen.findByText('@everyone');
      const trigger = screen.getByTestId('audience-segment');
      const pick = async () => {
        await userEvent.click(trigger);
        await userEvent.click(
          await screen.findByRole('menuitemradio', { name: /New today/ }),
        );
      };
      await pick();
      expect(await screen.findByText('@yesterday')).toBeInTheDocument();
      await vi.waitFor(() => expect(trigger).toHaveTextContent('14'));

      answer('today', 2);
      vi.setSystemTime(Date.parse('2026-12-22T08:00:00.000Z'));
      await pick();
      expect(await screen.findByText('@today')).toBeInTheDocument();
      expect(screen.queryByText('@yesterday')).not.toBeInTheDocument();
      await vi.waitFor(() => expect(trigger).toHaveTextContent('2'));
    } finally {
      vi.useRealTimers();
      vi.mocked(listContacts).mockImplementation(async () => ({
        rows: [contactFixture()],
        next: null,
        hasMore: false,
        estimatedTotal: 1,
      }));
    }
  });

  it('does not read the list being left again when All is picked', async () => {
    vi.mocked(listAudienceSegments).mockResolvedValue([
      { id: 'seg_email', name: 'Gave email', rules: [{ kind: 'email', value: 'has' }] },
    ]);
    renderWithProviders(<AudienceLayout />);
    await screen.findByText('@sunny');
    const trigger = screen.getByTestId('audience-segment');
    const pick = async (name: RegExp) => {
      await userEvent.click(trigger);
      await userEvent.click(await screen.findByRole('menuitemradio', { name }));
    };
    await pick(/Gave email/);
    await vi.waitFor(() => expect(trigger).toHaveTextContent('Gave email'));
    const readsOfSegment = () =>
      vi.mocked(listContacts).mock.calls.filter(([, query]) => query.has_email === 'true')
        .length;
    const before = readsOfSegment();
    await pick(/All/);
    await vi.waitFor(() => expect(trigger).toHaveTextContent('All'));
    expect(readsOfSegment()).toBe(before);
  });

  it('drops one rule by its ×, every rule by Clear all, and all of them from an empty list', async () => {
    vi.mocked(listContacts).mockImplementation(async (_account, query) => ({
      rows: query.has_phone ? [] : [contactFixture()],
      next: null,
      hasMore: false,
      estimatedTotal: query.has_phone ? 0 : 1,
    }));
    try {
      renderWithProviders(<AudienceLayout />);
      await screen.findByText('@sunny');
      const add = async (kind: string) => {
        if (!screen.queryByTestId(`audience-rule-${kind}`)) {
          fireEvent.click(screen.getByTestId('audience-filter'));
        }
        fireEvent.click(await screen.findByTestId(`audience-rule-${kind}`));
        await screen.findByTestId(`audience-rule-${kind}-chip`);
        await userEvent.keyboard('{Escape}');
      };
      const chip = (kind: string) => screen.queryByTestId(`audience-rule-${kind}-chip`);

      await add('email');
      await add('followsYou');
      fireEvent.click(
        screen.getByRole('button', { name: /remove.*has an email/i, hidden: true }),
      );
      expect(chip('email')).not.toBeInTheDocument();
      expect(chip('followsYou')).toBeInTheDocument();
      fireEvent.click(screen.getByTestId('audience-rules-clear'));
      expect(chip('followsYou')).not.toBeInTheDocument();

      await add('phone');
      fireEvent.click(await screen.findByTestId('audience-empty-clear'));
      expect(chip('phone')).not.toBeInTheDocument();
      expect(await screen.findByText('@sunny')).toBeInTheDocument();
    } finally {
      vi.mocked(listContacts).mockImplementation(async () => ({
        rows: [contactFixture()],
        next: null,
        hasMore: false,
        estimatedTotal: 1,
      }));
    }
  });

  it('starts another account with no filters, search, tag, page or picks (#54)', async () => {
    const account = { status: 'connected', pictureUrl: null };
    listChannelAccounts.mockResolvedValue([
      { ...account, id: 'cha_1', handle: 'Sunny Studio', connectionId: 'chc_1' },
      { ...account, id: 'cha_2', handle: 'Moon Studio', connectionId: 'chc_2' },
    ]);
    useChannelAccountStore.setState({ accountIdByOrganization: { org_1: 'cha_1' } });
    // A shared link: the first account keeps its search, tag and page cursor.
    renderWithProviders(<AudienceLayout />, {
      initialEntries: ['/?q=sunny&tag=vip&page=cur_9'],
    });
    await screen.findByText('@sunny');
    fireEvent.click(screen.getByTestId('audience-filter'));
    fireEvent.click(await screen.findByTestId('audience-rule-email'));
    expect(await screen.findByTestId('audience-rule-email-chip')).toBeInTheDocument();
    await vi.waitFor(() =>
      expect(vi.mocked(listContacts)).toHaveBeenLastCalledWith(
        'cha_1',
        expect.objectContaining({ q: 'sunny', tags: 'vip', has_email: 'true' }),
        'cur_9',
      ),
    );
    // A row picked in the table and a card picked in Select mode.
    fireEvent.click(screen.getByTestId('audience-table-select-row'));
    expect(await screen.findByTestId('audience-table-bulk-bar')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('audience-select-toggle'));
    expect(await screen.findByTestId('audience-select-bar')).toBeInTheDocument();

    act(() => useChannelAccountStore.getState().selectAccount('org_1', 'cha_2'));

    await vi.waitFor(() =>
      expect(vi.mocked(listContacts)).toHaveBeenLastCalledWith(
        'cha_2',
        // The order alone: no search, no tag, no rule, no `conditions`.
        { order: 'desc', sort: 'last_message_received_at' },
        undefined,
      ),
    );
    // Not one read of the new account carries the last one's search, tag or cursor —
    // not even the read of the switch render, before the URL catches up.
    const newAccountReads = vi
      .mocked(listContacts)
      .mock.calls.filter(([accountId]) => accountId === 'cha_2');
    expect(newAccountReads.length).toBeGreaterThan(0);
    for (const [, query, after] of newAccountReads) {
      expect(query).not.toHaveProperty('q');
      expect(query).not.toHaveProperty('tags');
      expect(after).toBeUndefined();
    }
    expect(screen.queryByTestId('audience-rule-email-chip')).not.toBeInTheDocument();
    expect(screen.queryByTestId('audience-rule-email')).not.toBeInTheDocument();
    expect(screen.getByTestId('audience-search')).toHaveValue('');
    // Nothing of the last account's contacts stays picked for a bulk action.
    expect(screen.queryByTestId('audience-table-bulk-bar')).not.toBeInTheDocument();
    expect(screen.queryByTestId('audience-select-bar')).not.toBeInTheDocument();
  });

  it('closes the Manage tags and New property dialogs when the account changes (#54)', async () => {
    const account = { status: 'connected', pictureUrl: null };
    listChannelAccounts.mockResolvedValue([
      { ...account, id: 'cha_1', handle: 'Sunny Studio', connectionId: 'chc_1' },
      { ...account, id: 'cha_2', handle: 'Moon Studio', connectionId: 'chc_2' },
      { ...account, id: 'cha_3', handle: 'Star Studio', connectionId: 'chc_3' },
    ]);
    useChannelAccountStore.setState({ accountIdByOrganization: { org_1: 'cha_1' } });
    const user = userEvent.setup();
    renderWithProviders(<AudienceLayout />);
    await screen.findByText('@sunny');
    const openFromMore = async (item: string) => {
      await user.click(screen.getByTestId('audience-more'));
      await user.click(await screen.findByTestId(item));
    };

    await openFromMore('audience-manage-tags');
    expect(await screen.findByTestId('audience-tags-dialog')).toBeInTheDocument();
    act(() => useChannelAccountStore.getState().selectAccount('org_1', 'cha_2'));
    await vi.waitFor(() =>
      expect(screen.queryByTestId('audience-tags-dialog')).not.toBeInTheDocument(),
    );

    await openFromMore('audience-create-property');
    expect(await screen.findByTestId('audience-property-dialog')).toBeInTheDocument();
    act(() => useChannelAccountStore.getState().selectAccount('org_1', 'cha_3'));
    await vi.waitFor(() =>
      expect(screen.queryByTestId('audience-property-dialog')).not.toBeInTheDocument(),
    );
  });

  it('drops a tag or segment delete, or a segment rename, asked on the last account (#54)', async () => {
    const account = { status: 'connected', pictureUrl: null };
    listChannelAccounts.mockResolvedValue(
      ['cha_1', 'cha_2', 'cha_3', 'cha_4'].map((id, index) => ({
        ...account,
        id,
        handle: `Studio ${index + 1}`,
        connectionId: `chc_${index + 1}`,
      })),
    );
    vi.mocked(listContactTags).mockResolvedValue([tagFixture({ tag: 'vip' })]);
    vi.mocked(listAudienceSegments).mockResolvedValue([
      { id: 'seg_phone', name: 'Has phone', rules: [{ kind: 'phone', value: 'has' }] },
    ]);
    useChannelAccountStore.setState({ accountIdByOrganization: { org_1: 'cha_1' } });
    const user = userEvent.setup();
    renderWithProviders(<AudienceLayout />);
    await screen.findByText('@sunny');
    const switchTo = (accountId: string) =>
      act(() => useChannelAccountStore.getState().selectAccount('org_1', accountId));
    /** Pick the saved segment, then one of its ⋯ actions. */
    const segmentAction = async (testId: string) => {
      await user.click(screen.getByTestId('audience-segment'));
      await user.click(await screen.findByRole('menuitemradio', { name: /Has phone/ }));
      await user.click(screen.getByTestId('audience-segment'));
      await user.click(await screen.findByTestId(testId));
    };

    // Manage tags → Delete on a tag: its confirm, then a switch.
    await user.click(screen.getByTestId('audience-more'));
    await user.click(await screen.findByTestId('audience-manage-tags'));
    const tagsDialog = await screen.findByTestId('audience-tags-dialog');
    await user.click(await within(tagsDialog).findByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('Delete the tag vip?')).toBeInTheDocument();
    switchTo('cha_2');
    await vi.waitFor(() =>
      expect(screen.queryByText('Delete the tag vip?')).not.toBeInTheDocument(),
    );

    // A segment's Rename, then a switch.
    await segmentAction('audience-segment-rename');
    expect(
      await screen.findByRole('dialog', { name: 'Rename segment' }),
    ).toBeInTheDocument();
    switchTo('cha_3');
    await vi.waitFor(() =>
      expect(
        screen.queryByRole('dialog', { name: 'Rename segment' }),
      ).not.toBeInTheDocument(),
    );

    // A segment's Delete confirm, then a switch.
    await segmentAction('audience-segment-delete');
    expect(await screen.findByText('Delete Has phone?')).toBeInTheDocument();
    switchTo('cha_4');
    await vi.waitFor(() =>
      expect(screen.queryByText('Delete Has phone?')).not.toBeInTheDocument(),
    );
  });

  it('gives a Viewer no checkboxes and no Select toggle (#53)', async () => {
    useOrganizationStore.setState({ permissions: ['contact:read'] });
    renderWithProviders(<AudienceLayout />);
    await screen.findByText('@sunny');
    expect(screen.queryByTestId('audience-table-select-row')).not.toBeInTheDocument();
    expect(screen.queryByTestId('audience-select-toggle')).not.toBeInTheDocument();
  });
});
