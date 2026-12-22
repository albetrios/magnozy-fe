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

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../shared/inbox.fixtures.ts';
import { markConversationRead } from '../shared/inbox-api.ts';
import { ConversationPage } from './ConversationPage.tsx';

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [] }),
}));
// The page's own wiring is under test: the header, the contact strip and the log stay out.
vi.mock('./components/ThreadHeader/index.ts', () => ({ ThreadHeader: () => null }));
vi.mock('./components/ContactStrip/index.ts', () => ({ ContactStrip: () => null }));
vi.mock('./components/MessageLog/index.ts', () => ({ MessageLog: () => null }));
/** What magnozy-be answers for any chat: its unread count and its last message's time. */
const server = vi.hoisted(() => ({ unread: 0, lastAt: '2026-12-12T10:00:00Z' }));
vi.mock('../shared/inbox-api.ts', () => ({
  getConversation: vi.fn(async (id: string) => {
    const conversation = conversationFixture({ id, unread_count: server.unread });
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

describe('ConversationPage', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    server.unread = 0;
    server.lastAt = '2026-12-12T10:00:00Z';
    vi.mocked(markConversationRead).mockClear();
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
