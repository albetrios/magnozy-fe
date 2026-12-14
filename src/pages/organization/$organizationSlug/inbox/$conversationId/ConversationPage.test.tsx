import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ConversationPage } from './ConversationPage.tsx';

vi.mock('../shared/inbox-api.ts', () => ({
  getConversation: vi.fn(async () => {
    throw new Error('not found');
  }),
  listMessages: vi.fn(async () => ({ rows: [], next: null, hasMore: false })),
  markConversationRead: vi.fn(),
}));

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
});
