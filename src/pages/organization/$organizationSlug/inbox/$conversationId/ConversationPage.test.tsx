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
import { ConversationPage } from './ConversationPage.tsx';

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));
vi.mock('@/shared/tenancy/my-organization-summaries.ts', () => ({
  useMyOrganizationSummaries: () => ({ data: [] }),
}));
// The page's own wiring is under test: the header, the contact strip and the log stay out.
vi.mock('./components/ThreadHeader/index.ts', () => ({ ThreadHeader: () => null }));
vi.mock('./components/ContactStrip/index.ts', () => ({ ContactStrip: () => null }));
vi.mock('./components/MessageLog/index.ts', () => ({ MessageLog: () => null }));
vi.mock('../shared/inbox-api.ts', () => ({
  getConversation: vi.fn(async (id: string) => conversationFixture({ id })),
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
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return {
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
});
