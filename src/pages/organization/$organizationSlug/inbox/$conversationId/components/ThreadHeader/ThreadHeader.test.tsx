import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../../../shared/inbox.fixtures.ts';
import { ThreadHeader } from './ThreadHeader.tsx';

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));
vi.mock('@/shared/hooks/useMyMembership/index.ts', () => ({
  useMyMembershipId: () => 'mem_me',
}));
vi.mock('@/shared/hooks/useMembers/index.ts', () => ({
  useMembers: () => ({ rows: [{ id: 'mem_x', name: 'Ada' }] }),
}));

describe('ThreadHeader', () => {
  it('goes back to the list', async () => {
    const onBack = vi.fn();
    renderWithProviders(
      <ThreadHeader
        conversation={conversationFixture()}
        organizationSlug="acme"
        onBack={onBack}
      />,
    );
    fireEvent.click(await screen.findByTestId('inbox-back'));
    expect(onBack).toHaveBeenCalled();
  });

  it('offers Take on an unassigned conversation', async () => {
    renderWithProviders(
      <ThreadHeader
        conversation={conversationFixture()}
        organizationSlug="acme"
        onBack={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('inbox-take')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-release')).not.toBeInTheDocument();
  });

  it('offers Unassign when the caller holds it', async () => {
    renderWithProviders(
      <ThreadHeader
        conversation={conversationFixture({
          taken_by: 'team_member',
          taken_by_member_id: 'mem_me',
        })}
        organizationSlug="acme"
        onBack={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('inbox-release')).toBeInTheDocument();
  });
});
