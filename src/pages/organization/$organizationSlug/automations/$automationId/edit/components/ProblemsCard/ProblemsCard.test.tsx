import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ProblemsCard } from './ProblemsCard.tsx';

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
});
