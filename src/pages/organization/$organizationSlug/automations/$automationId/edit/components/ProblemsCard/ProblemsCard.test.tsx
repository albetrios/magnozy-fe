import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ProblemsCard } from './ProblemsCard.tsx';

const access = vi.hoisted(() => ({ canReconnect: true }));
vi.mock('@/shared/hooks/useCan/index.ts', () => ({
  useCan: ({ permission }: { permission: string }) =>
    permission === 'channel-account:manage' ? access.canReconnect : true,
}));

vi.mock('../../../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  listHealthProblems: vi.fn().mockResolvedValue([
    {
      id: 'p1',
      kind: 'delivery_failing',
      automation: { id: 'aut_1', name: 'Guide' },
      channelConnectionId: null,
    },
    {
      id: 'p2',
      kind: 'delivery_failing',
      automation: { id: 'aut_2', name: 'Other' },
      channelConnectionId: null,
    },
    {
      id: 'p3',
      kind: 'token_expired',
      automation: { id: 'aut_3', name: 'Signed out' },
      channelConnectionId: null,
    },
  ]),
}));

describe('ProblemsCard', () => {
  it("lists this automation's problems with their fix", async () => {
    renderWithProviders(
      <ProblemsCard
        automation={{ id: 'aut_1', status: 'live' }}
        channelAccountId="cha_1"
        handle="studio"
        canFix
        onChoosePost={vi.fn()}
      />,
    );
    expect(await screen.findByTestId('builder-problems')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Retry failed' })).toBeInTheDocument();
  });

  it('shows nothing for a draft', () => {
    renderWithProviders(
      <ProblemsCard
        automation={{ id: 'aut_1', status: 'draft' }}
        channelAccountId="cha_1"
        handle="studio"
        canFix
        onChoosePost={vi.fn()}
      />,
    );
    expect(screen.queryByTestId('builder-problems')).not.toBeInTheDocument();
  });

  it.each([
    ['an Owner or Admin sees Reconnect', true],
    ['an Editor sees "Ask an Admin to reconnect." instead (bug 14)', false],
  ])('%s', async (_label, canReconnect) => {
    access.canReconnect = canReconnect;
    renderWithProviders(
      <ProblemsCard
        automation={{ id: 'aut_3', status: 'live' }}
        channelAccountId="cha_1"
        handle="studio"
        canFix
        onChoosePost={vi.fn()}
      />,
    );
    await screen.findByTestId('builder-problems');
    expect(screen.queryByRole('button', { name: 'Reconnect' }) !== null).toBe(
      canReconnect,
    );
    expect(screen.queryByTestId('automations-problem-ask-admin-p3') !== null).toBe(
      !canReconnect,
    );
  });
});
