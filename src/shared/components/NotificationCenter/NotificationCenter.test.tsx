import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MEDIA_QUERIES } from '@/shared/hooks/useMediaQuery/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const {
  useNotificationsMock,
  useUnreadCountMock,
  markReadMutate,
  markAllMutate,
  navigateMock,
  useParamsMock,
} = vi.hoisted(() => ({
  useNotificationsMock: vi.fn(),
  useUnreadCountMock: vi.fn(),
  markReadMutate: vi.fn(),
  markAllMutate: vi.fn(),
  navigateMock: vi.fn(),
  useParamsMock: vi.fn(),
}));
vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useNavigate: () => navigateMock,
  useParams: useParamsMock,
}));
vi.mock('@/shared/hooks/useNotifications/index.ts', () => ({
  useNotifications: useNotificationsMock,
  useUnreadCount: useUnreadCountMock,
  useMarkNotificationRead: () => ({ mutate: markReadMutate, isPending: false }),
  useMarkAllNotificationsRead: () => ({ mutate: markAllMutate, isPending: false }),
}));

import { NotificationCenter } from './NotificationCenter.tsx';

const ITEM = {
  id: 'ntf_x',
  category: 'member',
  title: 'New member joined',
  body: 'Ada Byron accepted your invitation.',
  isRead: false,
  href: null,
  createdAt: '2026-06-23T09:00:00.000Z',
};

beforeEach(() => {
  vi.resetAllMocks();
  useNotificationsMock.mockReturnValue({
    data: [ITEM],
    isLoading: false,
    isError: false,
  });
  useUnreadCountMock.mockReturnValue({ data: 3 });
  useParamsMock.mockReturnValue({ organizationSlug: 'acme' });
});

const TEAM_PAGE = '/organization/acme/automations/aut_k3m9x2p7q4w8z1r5t6y0u';

/**
 * Open the bell on a single notice, inside a router (a row that opens a page is
 * a router link), and return its row. `onOpenChange` tells whether the bell closed.
 */
async function openNotice(notice: Partial<typeof ITEM> & { href: string | null }) {
  useNotificationsMock.mockReturnValue({
    data: [{ ...ITEM, ...notice }],
    isLoading: false,
    isError: false,
  });
  const onOpenChange = vi.fn();
  // jsdom has no scrolling; the router restores scroll on every navigation.
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  const user = userEvent.setup();
  const { router } = renderWithProviders(
    <NotificationCenter onOpenChange={onOpenChange} />,
  );
  await user.click(await screen.findByTestId('notification-bell'));
  const row = await screen.findByTestId('notification-ntf_x');
  return { row, router, user, onOpenChange };
}

/** Open the bell on a single notice and click it. */
async function clickNotice(notice: Partial<typeof ITEM> & { href: string | null }) {
  const opened = await openNotice(notice);
  await opened.user.click(opened.row);
  return opened;
}

describe('NotificationCenter', () => {
  it('shows the bell with an unread badge', () => {
    render(<NotificationCenter />);
    expect(screen.getByTestId('notification-bell')).toBeInTheDocument();
    expect(screen.getByTestId('notification-badge')).toHaveTextContent('3');
  });

  it('hides the badge when there are no unread notifications', () => {
    useUnreadCountMock.mockReturnValue({ data: 0 });
    render(<NotificationCenter />);
    expect(screen.queryByTestId('notification-badge')).not.toBeInTheDocument();
  });

  it('opens a panel listing notifications', async () => {
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    expect(await screen.findByTestId('notifications-list')).toBeInTheDocument();
    expect(screen.getByText('New member joined')).toBeInTheDocument();
  });

  it('shows an empty state when the inbox is empty', async () => {
    useNotificationsMock.mockReturnValue({ data: [], isLoading: false, isError: false });
    useUnreadCountMock.mockReturnValue({ data: 0 });
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    expect(await screen.findByTestId('empty-state')).toBeInTheDocument();
    // An action that can never apply to an empty inbox is hidden, not disabled.
    expect(screen.queryByTestId('notification-mark-all')).not.toBeInTheDocument();
  });

  it('marks an unread item read on click', async () => {
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    await user.click(await screen.findByTestId('notification-ntf_x'));
    expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
  });

  it('never sends two PATCHes when a row is double-clicked', async () => {
    // `markRead.isPending` is shared React state — it lands a render too late to
    // stop the second click, so the per-id ref is what holds.
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    const row = await screen.findByTestId('notification-ntf_x');

    act(() => {
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      row.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    await waitFor(() => expect(markReadMutate).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(markReadMutate).toHaveBeenCalledTimes(1);
  });

  it('opens a team link in the app: marks read, closes the bell, opens the page (#32)', async () => {
    const { row, router, onOpenChange } = await openNotice({
      href: `${window.location.origin}${TEAM_PAGE}?tab=runs#latest`,
    });
    // A real link: a new tab (Cmd/middle click) or a copied address works too.
    expect(row.tagName).toBe('A');
    expect(row).toHaveAttribute('href', `${TEAM_PAGE}?tab=runs#latest`);

    await userEvent.click(row);

    expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(router.state.location.pathname).toBe(TEAM_PAGE));
    expect(router.state.location.search).toEqual({ tab: 'runs' });
    expect(router.state.location.hash).toBe('latest');
  });

  it('opens a team link a server sent from another address of the website by its path', async () => {
    const { router } = await clickNotice({
      href: `https://app.example.test${TEAM_PAGE}`,
    });

    expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
    await waitFor(() => expect(router.state.location.pathname).toBe(TEAM_PAGE));
  });

  it('opens Settings on the panel a settings link names, over that page', async () => {
    const { router } = await clickNotice({
      href: `${window.location.origin}/organization/acme/automations#settings/organization/connected-accounts`,
    });

    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/organization/acme/automations'),
    );
    expect(router.state.location.hash).toBe('settings/organization/connected-accounts');
  });

  it('opens a stored bare path in the open team (#30)', async () => {
    const { row, router } = await clickNotice({ href: '/health' });

    expect(row).toHaveAttribute('href', '/organization/acme/automations');
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/organization/acme/automations'),
    );
  });

  it.each([
    ['/instagram', 'settings/organization/connected-accounts'],
    ['/billing', 'settings/organization/billing'],
  ])(
    'opens Settings over this page for a stored %s, and closes the bell',
    async (href, hash) => {
      const { row, onOpenChange } = await clickNotice({ href });

      expect(row.tagName).toBe('BUTTON');
      expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
      expect(navigateMock).toHaveBeenCalledWith({ to: '.', hash });
      expect(onOpenChange).toHaveBeenLastCalledWith(false);
    },
  );

  it('opens a read notice’s page without marking it read again', async () => {
    const { router } = await clickNotice({ isRead: true, href: '/contacts' });

    expect(markReadMutate).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(router.state.location.pathname).toBe('/organization/acme/audience'),
    );
  });

  it('leaves the bell open when a notice opens in a new tab (Cmd-click)', async () => {
    const { row, router, user, onOpenChange } = await openNotice({ href: '/health' });
    // The browser opens the tab; stop jsdom from trying to follow the link itself.
    const stopFollow = (event: Event) => event.preventDefault();
    window.addEventListener('click', stopFollow);
    try {
      await user.keyboard('{Meta>}');
      await user.click(row);
      await user.keyboard('{/Meta}');
    } finally {
      window.removeEventListener('click', stopFollow);
    }

    expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByTestId('notifications-list')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('marks a notice read when it opens in a new tab by a middle click', async () => {
    const { row, router, user, onOpenChange } = await openNotice({ href: '/health' });

    await user.pointer({ keys: '[MouseMiddle]', target: row });

    expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(router.state.location.pathname).toBe('/');
  });

  it.each([
    ['without a link', null],
    ['linking to another website', 'https://elsewhere.test/promo'],
    ['linking to a script', 'javascript:alert(1)'],
  ])('only marks a notice read %s, and keeps the bell open', async (_case, href) => {
    const { row, router, onOpenChange } = await clickNotice({ href });

    expect(row.tagName).toBe('BUTTON');
    expect(markReadMutate).toHaveBeenCalledWith('ntf_x', expect.anything());
    expect(navigateMock).not.toHaveBeenCalled();
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByTestId('notifications-list')).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/');
  });

  it('marks all read', async () => {
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    await user.click(await screen.findByTestId('notification-mark-all'));
    expect(markAllMutate).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['member', 'lucide-user-plus'],
    ['billing', 'lucide-zap'],
    ['security', 'lucide-shield-check'],
    ['system', 'lucide-bell'],
  ])('marks a %s notification with its own icon', async (category, iconClass) => {
    useNotificationsMock.mockReturnValue({
      data: [{ ...ITEM, category }],
      isLoading: false,
      isError: false,
    });
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    const row = await screen.findByTestId('notification-ntf_x');
    expect(row.querySelector(`svg.${iconClass}`)).not.toBeNull();
  });

  it('draws a row as an All sections row: the category tone tile, the unread weight and dot', async () => {
    const user = userEvent.setup();
    useNotificationsMock.mockReturnValue({
      data: [ITEM, { ...ITEM, id: 'ntf_read', category: 'billing', isRead: true }],
      isLoading: false,
      isError: false,
    });
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    const unread = await screen.findByTestId('notification-ntf_x');
    // Team changes take the Users room's slate; billing the Payments room's peach.
    expect(unread.querySelector('.bg-tone-slate')).not.toBeNull();
    expect(within(unread).getByText('New member joined')).toHaveClass('font-semibold');
    expect(unread.querySelector('.bg-success')).not.toBeNull();
    const read = screen.getByTestId('notification-ntf_read');
    expect(read.querySelector('.bg-tone-peach')).not.toBeNull();
    expect(read.querySelector('.bg-success')).toBeNull();
  });

  it('draws the illustrated empty state in the popover from md', async () => {
    const { matchMedia } = window;
    // ResponsivePopover: a popover from md, a bottom sheet below (launch §3.2).
    window.matchMedia = ((query: string) => ({
      ...matchMedia(query),
      matches: query === MEDIA_QUERIES.desktop,
    })) as typeof window.matchMedia;
    try {
      useNotificationsMock.mockReturnValue({
        data: [],
        isLoading: false,
        isError: false,
      });
      useUnreadCountMock.mockReturnValue({ data: 0 });
      const user = userEvent.setup();
      render(<NotificationCenter />);
      await user.click(screen.getByTestId('notification-bell'));
      expect(await screen.findByTestId('empty-state-illustration')).toBeInTheDocument();
      const frame = screen.getByTestId('notification-popover');
      expect(frame).toHaveAttribute('data-frame', 'popover');
      expect(frame).toHaveClass('rounded-xl');
    } finally {
      window.matchMedia = matchMedia;
    }
  });

  it('draws the illustrated empty state in a bottom sheet on a phone', async () => {
    useNotificationsMock.mockReturnValue({ data: [], isLoading: false, isError: false });
    useUnreadCountMock.mockReturnValue({ data: 0 });
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    expect(await screen.findByTestId('empty-state-illustration')).toBeInTheDocument();
    expect(screen.getByTestId('notification-popover')).toHaveAttribute(
      'data-frame',
      'sheet',
    );
  });

  it('shows placeholders while the inbox loads', async () => {
    useNotificationsMock.mockReturnValue({
      data: undefined,
      isLoading: true,
      isError: false,
    });
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    expect((await screen.findByTestId('notifications-loading')).children).toHaveLength(3);
  });

  it('retries a failed inbox load in place', async () => {
    const refetch = vi.fn();
    useNotificationsMock.mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      refetch,
    });
    const user = userEvent.setup();
    render(<NotificationCenter />);
    await user.click(screen.getByTestId('notification-bell'));
    await user.click(await screen.findByTestId('retry-button'));
    expect(refetch).toHaveBeenCalledTimes(1);
  });
});
