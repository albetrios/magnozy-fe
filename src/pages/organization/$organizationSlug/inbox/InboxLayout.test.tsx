import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { InboxLayout } from './InboxLayout.tsx';

vi.mock('@/shared/api/conversation-counts-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getConversationCounts: vi.fn(async () => ({
    unread: 0,
    mine: 0,
    unassigned: 0,
    waiting_on_us: 0,
  })),
}));
vi.mock('./shared/inbox-api.ts', () => ({
  listConversations: vi.fn(async () => ({ rows: [], next: null, hasMore: false })),
  listConversationChanges: vi.fn(async () => ({
    changedIds: [],
    nextSince: '2026-12-12T00:00:00Z',
    isFullReloadNeeded: false,
  })),
}));

describe('InboxLayout', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('renders the tools bar and the conversation list', async () => {
    renderWithProviders(<InboxLayout />);
    expect(await screen.findByTestId('inbox-page')).toBeInTheDocument();
    expect(screen.getByTestId('inbox-toolbar')).toBeInTheDocument();
    expect(screen.getByTestId('inbox-list')).toBeInTheDocument();
  });

  it('asks to pick a conversation when none is open', async () => {
    renderWithProviders(<InboxLayout />);
    expect(await screen.findByTestId('inbox-pick-conversation')).toBeInTheDocument();
  });

  it('never lets the chat column squeeze the list (#54)', async () => {
    const { container } = renderWithProviders(<InboxLayout />);
    await screen.findByTestId('inbox-page');
    const card = container.querySelector('[data-slot="inbox-card"]');
    expect(card?.className).toContain('md:grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)]');
  });

  it('shows the search field with its label', async () => {
    renderWithProviders(<InboxLayout />);
    expect(await screen.findByTestId('inbox-search')).toHaveAttribute('type', 'search');
  });
});
