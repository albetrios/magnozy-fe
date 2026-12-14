import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { messageFixture } from '../../../shared/inbox.fixtures.ts';
import { MessageLog } from './MessageLog.tsx';

vi.mock('../../../shared/inbox-api.ts', () => ({
  listMessages: vi.fn(async () => ({
    rows: [
      messageFixture({ id: 'igm_2', text: 'Second', sent_at: '2026-12-12T10:05:00Z' }),
      messageFixture({ id: 'igm_1', text: 'First' }),
    ],
    next: null,
    hasMore: false,
  })),
  retryReply: vi.fn(),
}));

describe('MessageLog', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('shows messages oldest first', async () => {
    renderWithProviders(<MessageLog conversationId="igc_1" handle="@sunny" />);
    const first = await screen.findByText('First');
    const second = screen.getByText('Second');
    expect(
      first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId('inbox-log')).toBeInTheDocument();
  });
});
