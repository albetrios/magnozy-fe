import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
        answerMissedDays={7}
        onAnswerMissedDays={vi.fn()}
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
        answerMissedDays={7}
        onAnswerMissedDays={vi.fn()}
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
        answerMissedDays={7}
        onAnswerMissedDays={vi.fn()}
        onClose={vi.fn()}
        onConfirm={vi.fn(async () => {})}
      />,
    );
    expect(screen.queryByTestId('automations-pause-keep')).not.toBeInTheDocument();
  });

  it('asks how many days back Answer missed comments reads, 7 by default', async () => {
    const user = userEvent.setup();
    const onDays = vi.fn();
    renderWithProviders(
      <StatusConfirm
        pending={{ kind: 'answerMissed', row }}
        keepFollowUps
        onKeepFollowUps={vi.fn()}
        answerMissedDays={7}
        onAnswerMissedDays={onDays}
        onClose={vi.fn()}
        onConfirm={vi.fn(async () => {})}
      />,
    );
    expect(
      await screen.findByTestId('automations-confirm-answerMissed'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Answer missed comments on “Send the guide”?'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('radiogroup', { name: 'How many days back' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('automations-answer-missed-days-7')).toHaveAttribute(
      'aria-checked',
      'true',
    );
    await user.click(screen.getByTestId('automations-answer-missed-days-3'));
    expect(onDays).toHaveBeenCalledWith(3);
  });
});
