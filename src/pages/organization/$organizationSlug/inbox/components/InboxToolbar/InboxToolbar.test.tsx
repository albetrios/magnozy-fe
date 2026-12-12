import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { InboxToolbar } from './InboxToolbar.tsx';

vi.mock('@/shared/api/conversation-counts-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getConversationCounts: vi.fn(async () => ({
    unread: 1,
    mine: 2,
    unassigned: 3,
    waiting_on_us: 0,
  })),
}));

describe('InboxToolbar', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('clears an active filter', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <InboxToolbar search={{ filter: 'mine', q: '' }} onChange={onChange} />,
    );
    fireEvent.click(await screen.findByTestId('inbox-filter-clear'));
    expect(onChange).toHaveBeenCalledWith({ filter: 'all' });
  });

  it('hides the clear control on the default filter', async () => {
    renderWithProviders(
      <InboxToolbar search={{ filter: 'all', q: '' }} onChange={vi.fn()} />,
    );
    expect(await screen.findByTestId('inbox-toolbar')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-filter-clear')).not.toBeInTheDocument();
  });

  it('clears the search', async () => {
    const onChange = vi.fn();
    renderWithProviders(
      <InboxToolbar search={{ filter: 'all', q: 'sun' }} onChange={onChange} />,
    );
    fireEvent.click(await screen.findByTestId('inbox-search-clear'));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith({ q: '' }));
  });
});
