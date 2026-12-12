import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../../shared/inbox.fixtures.ts';
import { listConversations } from '../../shared/inbox-api.ts';
import { ConversationList } from './ConversationList.tsx';

vi.mock('../../shared/inbox-api.ts', () => ({
  listConversations: vi.fn(),
}));

const listMock = vi.mocked(listConversations);

describe('ConversationList', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listMock.mockReset();
  });

  it('lists conversations and opens one', async () => {
    listMock.mockResolvedValue({
      rows: [conversationFixture()],
      next: null,
      hasMore: false,
    });
    const onOpen = vi.fn();
    renderWithProviders(
      <ConversationList
        search={{ filter: 'all', q: '' }}
        activeId={undefined}
        onOpen={onOpen}
        onShowAll={vi.fn()}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-convo-igc_1'));
    expect(onOpen).toHaveBeenCalled();
  });

  it('offers to clear a filter that matches nothing', async () => {
    listMock.mockResolvedValue({ rows: [], next: null, hasMore: false });
    const onShowAll = vi.fn();
    renderWithProviders(
      <ConversationList
        search={{ filter: 'mine', q: '' }}
        activeId={undefined}
        onOpen={vi.fn()}
        onShowAll={onShowAll}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-empty-clear'));
    expect(onShowAll).toHaveBeenCalled();
  });
});
