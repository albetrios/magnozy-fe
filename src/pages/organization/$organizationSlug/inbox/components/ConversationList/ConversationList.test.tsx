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
const { useMyMembershipId } = vi.hoisted(() => ({
  useMyMembershipId: vi.fn<() => string | null | undefined>(() => 'mem_me'),
}));
vi.mock('@/shared/hooks/useMyMembership/index.ts', () => ({ useMyMembershipId }));

const listMock = vi.mocked(listConversations);

describe('ConversationList', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    listMock.mockReset();
    useMyMembershipId.mockReturnValue('mem_me');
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

  describe('the swipe’s Take over (#60)', () => {
    const props = {
      search: { filter: 'all', q: '' },
      activeId: undefined,
      onOpen: vi.fn(),
      onShowAll: vi.fn(),
    } as const;

    beforeEach(() => {
      listMock.mockResolvedValue({
        rows: [
          conversationFixture({ taken_by: 'team_member', taken_by_member_id: 'mem_x' }),
        ],
        next: null,
        hasMore: false,
      });
    });

    it('is not offered while my membership id loads', async () => {
      useMyMembershipId.mockReturnValue(undefined);
      renderWithProviders(<ConversationList {...props} />);
      await screen.findByTestId('inbox-convo-igc_1');
      expect(screen.getByText('Mark read')).toBeInTheDocument();
      expect(screen.queryByText('Take over')).not.toBeInTheDocument();
    });

    it('is offered on a teammate’s chat once it knows who I am', async () => {
      renderWithProviders(<ConversationList {...props} />);
      await screen.findByTestId('inbox-convo-igc_1');
      expect(screen.getByText('Take over')).toBeInTheDocument();
    });
  });
});
