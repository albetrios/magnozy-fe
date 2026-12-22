import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { conversationFixture } from '../../../shared/inbox.fixtures.ts';
import { ThreadHeader } from './ThreadHeader.tsx';

vi.mock('@/shared/hooks/useCan/index.ts', () => ({ useCan: () => true }));
const { useMyMembershipId } = vi.hoisted(() => ({
  useMyMembershipId: vi.fn<() => string | null | undefined>(() => 'mem_me'),
}));
vi.mock('@/shared/hooks/useMyMembership/index.ts', () => ({ useMyMembershipId }));
vi.mock('@/shared/hooks/useMembers/index.ts', () => ({
  useMembers: () => ({ rows: [{ id: 'mem_x', name: 'Ada' }] }),
}));

describe('ThreadHeader', () => {
  beforeEach(() => {
    useMyMembershipId.mockReturnValue('mem_me');
  });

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

  it('offers Take over on a teammate’s chat once it knows who I am (#60)', async () => {
    renderWithProviders(
      <ThreadHeader
        conversation={conversationFixture({
          taken_by: 'team_member',
          taken_by_member_id: 'mem_x',
        })}
        organizationSlug="acme"
        onBack={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('inbox-take')).toHaveTextContent('Take over');
  });

  it('offers neither Take nor Take over while my membership id loads (#60)', async () => {
    useMyMembershipId.mockReturnValue(undefined);
    renderWithProviders(
      <ThreadHeader
        conversation={conversationFixture({
          taken_by: 'team_member',
          taken_by_member_id: 'mem_x',
        })}
        organizationSlug="acme"
        onBack={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('inbox-back')).toBeInTheDocument();
    expect(screen.queryByTestId('inbox-take')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Take/ })).not.toBeInTheDocument();
  });
});
