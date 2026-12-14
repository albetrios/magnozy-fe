import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { goalByKey } from '../../onboarding-flow.ts';
import { GoalStep } from './GoalStep.tsx';

describe('GoalStep', () => {
  it('moves through the goals with the arrow keys, flipped in RTL', () => {
    expect(goalByKey(null, 'ArrowRight', false)).toBe('comments');
    expect(goalByKey('comments', 'ArrowDown', false)).toBe('email');
    expect(goalByKey('comments', 'ArrowLeft', false)).toBe('support');
    expect(goalByKey('comments', 'ArrowLeft', true)).toBe('email');
    expect(goalByKey('comments', 'Enter', false)).toBeNull();
  });

  it('picks a goal and only continues with one', async () => {
    const onPick = vi.fn();
    const onContinue = vi.fn();
    renderWithProviders(<GoalStep goal={null} onPick={onPick} onContinue={onContinue} />);
    fireEvent.click(await screen.findByTestId('onboarding-goal-sell'));
    expect(onPick).toHaveBeenCalledWith('sell');
    fireEvent.click(screen.getByTestId('onboarding-continue'));
    expect(onContinue).not.toHaveBeenCalled();
  });

  it('marks the picked goal checked', async () => {
    renderWithProviders(<GoalStep goal="email" onPick={vi.fn()} onContinue={vi.fn()} />);
    // The test id sits on the visible card label; its radio holds the state.
    const card = (await screen.findByTestId('onboarding-goal-email')) as HTMLLabelElement;
    expect(card.control).toBeChecked();
    expect(screen.getByRole('radio', { name: /./, checked: true })).toBe(card.control);
  });
});
