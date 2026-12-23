import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { listChannelAccounts } from '@/shared/api/channel-accounts-api.ts';
import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useChannelAccountStore } from '@/shared/store/useChannelAccountStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../shared/inbox.fixtures.ts';
import { getConversation, markConversationRead } from '../shared/inbox-api.ts';
import { ConversationPage } from './ConversationPage.tsx';

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [] }),
}));
// The page's own wiring is under test: the header, the contact strip and the log stay out.
vi.mock('./components/ThreadHeader/index.ts', () => ({ ThreadHeader: () => null }));
vi.mock('./components/ContactStrip/index.ts', () => ({ ContactStrip: () => null }));
/** What the page last handed the log: whether her reply window reads closed (Retry). */
const log = vi.hoisted(() => ({ windowClosed: undefined as boolean | undefined }));
vi.mock('./components/MessageLog/index.ts', () => ({
  MessageLog: ({ windowClosed }: { windowClosed?: boolean }) => {
    log.windowClosed = windowClosed;
    return null;
  },
}));
/**
 * What magnozy-be answers for any chat: its unread count, its last message's time and the
 * account it belongs to (`ca_1` unless named) — and the workspace's accounts.
 */
const server = vi.hoisted(() => ({
  unread: 0,
  lastAt: '2026-12-12T10:00:00Z',
  accountOf: {} as Record<string, string>,
  accounts: [] as ChannelAccount[],
  window: { is_open: true, ends_at: null as string | null },
}));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => server.accounts),
}));
vi.mock('../shared/inbox-api.ts', () => ({
  getConversation: vi.fn(async (id: string) => {
    const conversation = conversationFixture({
      id,
      unread_count: server.unread,
      channel_account_id: server.accountOf[id] ?? 'ca_1',
      window: server.window,
    });
    return {
      ...conversation,
      last_message: { ...conversation.last_message, at: server.lastAt },
    };
  }),
  listMessages: vi.fn(async () => ({ rows: [], next: null, hasMore: false })),
  markConversationRead: vi.fn(async (id: string) => conversationFixture({ id })),
}));

/** The page at `/organization/acme/inbox/<conversationId>` on a real router, so it stays mounted. */
function renderAt(conversationId: string) {
  const rootRoute = createRootRoute({ component: () => <Outlet /> });
  const pageRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/organization/$organizationSlug/inbox/$conversationId',
    component: ConversationPage,
  });
  const router = createRouter({
    routeTree: rootRoute.addChildren([pageRoute]),
    history: createMemoryHistory({
      initialEntries: [`/organization/acme/inbox/${conversationId}`],
    }),
  });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return {
    /** The inbox's poll saw a change: every read is fetched again. */
    refresh: () => act(() => queryClient.invalidateQueries()),
    open: (next: string) =>
      act(() =>
        router.navigate({
          to: '/organization/$organizationSlug/inbox/$conversationId',
          params: { organizationSlug: 'acme', conversationId: next },
        }),
      ),
  };
}

/** One of the workspace's Instagram accounts. */
function account(id: string, overrides: Partial<ChannelAccount> = {}): ChannelAccount {
  return {
    id,
    handle: id.replace('ca_', 'shop.'),
    status: 'connected',
    connectionId: 'cc_1',
    pictureUrl: null,
    isPaused: false,
    ...overrides,
  };
}

/** The workspace's current account, as the identity menu and the screens read it. */
const currentAccount = () =>
  useChannelAccountStore.getState().accountIdByOrganization.org_1;

/** Lets the page's reads answer and its effects run. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));

describe('ConversationPage', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    useChannelAccountStore.setState({ accountIdByOrganization: {} });
    server.unread = 0;
    server.lastAt = '2026-12-12T10:00:00Z';
    server.window = { is_open: true, ends_at: null };
    server.accountOf = {};
    server.accounts = [];
    vi.mocked(markConversationRead).mockClear();
    vi.mocked(listChannelAccounts).mockClear();
  });

  describe('the account the conversation belongs to (lane 12 #8)', () => {
    it('makes it the current account when it is another one', async () => {
      server.accounts = [account('ca_1'), account('ca_2')];
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_2');
      renderAt('igc_1');
      await vi.waitFor(() => expect(currentAccount()).toBe('ca_1'));
    });

    it('writes nothing when it is already the current one', async () => {
      server.accounts = [account('ca_1'), account('ca_2')];
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_1');
      const writes = vi.fn();
      const unsubscribe = useChannelAccountStore.subscribe(writes);
      renderAt('igc_1');
      await screen.findByTestId('inbox-composer');
      await settle();
      unsubscribe();
      expect(writes).not.toHaveBeenCalled();
    });

    it.each([
      ['revoked', [account('ca_1', { status: 'revoked' }), account('ca_2')]],
      ['not listed (yet)', [account('ca_2'), account('ca_3')]],
    ])('never switches to an account that is %s', async (_case, accounts) => {
      server.accounts = accounts;
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_2');
      renderAt('igc_1');
      await screen.findByTestId('inbox-composer');
      await settle();
      expect(currentAccount()).toBe('ca_2');
    });

    it('follows an account connected elsewhere once a read lists it', async () => {
      server.accounts = [account('ca_2')];
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_2');
      const page = renderAt('igc_1');
      await screen.findByTestId('inbox-composer');
      await settle();
      expect(currentAccount()).toBe('ca_2');

      // A teammate connected the chat's account; the inbox reads the accounts again.
      server.accounts = [account('ca_1'), account('ca_2')];
      await page.refresh();
      await vi.waitFor(() => expect(currentAccount()).toBe('ca_1'));
    });

    it('follows once a failed accounts read succeeds', async () => {
      server.accounts = [account('ca_1'), account('ca_2')];
      vi.mocked(listChannelAccounts).mockRejectedValueOnce(new Error('offline'));
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_2');
      const page = renderAt('igc_1');
      await screen.findByTestId('inbox-composer');
      await vi.waitFor(() => expect(listChannelAccounts).toHaveBeenCalledTimes(1));
      await settle();
      expect(currentAccount()).toBe('ca_2');

      await page.refresh();
      await vi.waitFor(() => expect(currentAccount()).toBe('ca_1'));
    });

    it('never undoes a pick the member makes while the chat stays open', async () => {
      server.accounts = [account('ca_1'), account('ca_2')];
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_2');
      const page = renderAt('igc_1');
      await vi.waitFor(() => expect(currentAccount()).toBe('ca_1'));

      act(() => useChannelAccountStore.getState().selectAccount('org_1', 'ca_2'));
      await page.refresh();
      await settle();
      expect(currentAccount()).toBe('ca_2');
    });

    it('follows each conversation opened, once', async () => {
      server.accounts = [account('ca_1'), account('ca_2')];
      server.accountOf = { igc_2: 'ca_2' };
      useChannelAccountStore.getState().selectAccount('org_1', 'ca_2');
      const page = renderAt('igc_1');
      await vi.waitFor(() => expect(currentAccount()).toBe('ca_1'));
      await page.open('igc_2');
      await vi.waitFor(() => expect(currentAccount()).toBe('ca_2'));
    });
  });

  describe("her reply window, as the log's Retry reads it (D33)", () => {
    it('reads closed once its end has passed, though the read said open — as the composer does', async () => {
      server.window = {
        is_open: true,
        ends_at: new Date(Date.now() - 60_000).toISOString(),
      };
      renderAt('igc_1');
      await screen.findByTestId('inbox-composer');
      expect(log.windowClosed).toBe(true);
    });

    it('closes the composer and hides Retry on the same tick, though the composer remounted', async () => {
      // Only the minute clock and the time are faked: the reads still answer on real timers.
      vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
      try {
        server.window = {
          is_open: true,
          ends_at: new Date(Date.now() + 45_000).toISOString(),
        };
        const page = renderAt('igc_1');
        await screen.findByTestId('inbox-composer');
        // Another chat 30 s in: its composer mounts afresh, the page and its clock stay.
        act(() => vi.advanceTimersByTime(30_000));
        await page.open('igc_2');
        await settle();
        const composerOpen = () =>
          screen.getByTestId('inbox-composer').closest('[data-closed]') === null;
        expect(composerOpen()).toBe(true);
        expect(log.windowClosed).toBe(false);

        // The page's minute tick, 15 s after the window's end: both read it closed at once.
        act(() => vi.advanceTimersByTime(30_000));
        expect(composerOpen()).toBe(false);
        expect(log.windowClosed).toBe(true);
      } finally {
        vi.useRealTimers();
      }
    });

    it('reads open before its end', async () => {
      server.window = {
        is_open: true,
        ends_at: new Date(Date.now() + 60 * 60_000).toISOString(),
      };
      renderAt('igc_1');
      await screen.findByTestId('inbox-composer');
      expect(log.windowClosed).toBe(false);
    });
  });

  it('renders the pane container', async () => {
    renderWithProviders(<ConversationPage />);
    expect(await screen.findByTestId('inbox-thread')).toBeInTheDocument();
  });

  it('shows no composer before the conversation has loaded', async () => {
    renderWithProviders(<ConversationPage />);
    await screen.findByTestId('inbox-thread');
    expect(screen.queryByTestId('inbox-composer')).not.toBeInTheDocument();
  });

  it('opens another chat with an empty reply box (#59)', async () => {
    // Chat two was opened before, so it shows at once from the cache (no spinner between).
    const page = renderAt('igc_2');
    await screen.findByTestId('inbox-composer');
    await page.open('igc_1');
    fireEvent.change(await screen.findByTestId('inbox-composer'), {
      target: { value: 'Meant for chat one' },
    });
    expect(screen.getByTestId('inbox-composer')).toHaveValue('Meant for chat one');

    await page.open('igc_2');

    expect(screen.getByTestId('inbox-composer')).toHaveValue('');
  });

  it('keeps the chat and the reply being typed when a background refresh fails (#62)', async () => {
    const page = renderAt('igc_1');
    fireEvent.change(await screen.findByTestId('inbox-composer'), {
      target: { value: 'Half a reply' },
    });
    vi.mocked(getConversation).mockRejectedValueOnce(new Error('offline'));
    await page.refresh();
    await settle();
    expect(screen.getByTestId('inbox-composer')).toHaveValue('Half a reply');
  });

  it('gives way to "not found" when the open chat is gone', async () => {
    const page = renderAt('igc_1');
    await screen.findByTestId('inbox-composer');
    vi.mocked(getConversation).mockRejectedValueOnce(
      new HttpError('gone', 404, '/conversations/igc_1', 'GET'),
    );
    await page.refresh();
    await vi.waitFor(() =>
      expect(screen.queryByTestId('inbox-composer')).not.toBeInTheDocument(),
    );
  });

  it('marks the open chat read again when a new message arrives, never twice for one (#61)', async () => {
    server.unread = 2;
    // The first mark fails: its key is kept, so the same message is not marked again.
    vi.mocked(markConversationRead).mockRejectedValueOnce(new Error('offline'));
    const page = renderAt('igc_1');
    await vi.waitFor(() => expect(markConversationRead).toHaveBeenCalledTimes(1));
    expect(markConversationRead).toHaveBeenLastCalledWith('igc_1');

    await page.refresh();
    await screen.findByTestId('inbox-composer');
    expect(markConversationRead).toHaveBeenCalledTimes(1);

    server.unread = 3;
    server.lastAt = '2026-12-12T10:05:00Z';
    await page.refresh();
    await vi.waitFor(() => expect(markConversationRead).toHaveBeenCalledTimes(2));
    expect(markConversationRead).toHaveBeenLastCalledWith('igc_1');
  });

  it('sends the mark for a new message while the one before is still in flight (#61)', async () => {
    server.unread = 2;
    // The first mark hangs: magnozy-be has not answered when the next message arrives.
    let answerFirst: (value: ReturnType<typeof conversationFixture>) => void = () => {};
    vi.mocked(markConversationRead).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          answerFirst = resolve;
        }),
    );
    const page = renderAt('igc_1');
    await vi.waitFor(() => expect(markConversationRead).toHaveBeenCalledTimes(1));

    server.unread = 3;
    server.lastAt = '2026-12-12T10:05:00Z';
    await page.refresh();
    // Its own write, not joined to the first: magnozy-be may have applied that one before
    // the new message landed.
    await vi.waitFor(() => expect(markConversationRead).toHaveBeenCalledTimes(2));
    expect(markConversationRead).toHaveBeenLastCalledWith('igc_1');
    await act(async () => {
      answerFirst(conversationFixture({ id: 'igc_1' }));
    });
  });
});
