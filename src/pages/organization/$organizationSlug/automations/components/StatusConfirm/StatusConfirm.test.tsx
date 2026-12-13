import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import type { AutomationRow } from '../../shared/automation-contracts.ts';
import { StatusConfirm } from './StatusConfirm.tsx';

const row = { id: 'aut_1', name: 'Send the guide' } as AutomationRow;

describe('StatusConfirm', () => {
  it('offers to keep follow-ups when pausing', async () => {
    renderWithProviders(
      <StatusConfirm
        pending={{ kind: 'pause', row }}
        keepFollowUps
        onKeepFollowUps={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn(async () => {})}
      />,
    );
    expect(await screen.findByTestId('automations-pause-keep')).toBeInTheDocument();
    expect(screen.getByTestId('confirm-icon')).toBeInTheDocument();
  });

  it.each(['goLive', 'delete'] as const)('draws the icon tile on %s', async (kind) => {
    renderWithProviders(
      <StatusConfirm
        pending={{ kind, row }}
        keepFollowUps
        onKeepFollowUps={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn(async () => {})}
      />,
    );
    expect(await screen.findByTestId('confirm-icon')).toBeInTheDocument();
  });

  it('stays closed with nothing pending', () => {
    renderWithProviders(
      <StatusConfirm
        pending={null}
        keepFollowUps
        onKeepFollowUps={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn(async () => {})}
      />,
    );
    expect(screen.queryByTestId('automations-pause-keep')).not.toBeInTheDocument();
  });
});
