import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { FirstAutomationStep } from './FirstAutomationStep.tsx';

describe('FirstAutomationStep', () => {
  it('shows the goal template and its three exits', async () => {
    const onGoLive = vi.fn();
    const onEditFirst = vi.fn();
    const onSkip = vi.fn();
    renderWithProviders(
      <FirstAutomationStep
        goal="comments"
        handle="@nora"
        busy={null}
        onGoLive={onGoLive}
        onEditFirst={onEditFirst}
        onSkip={onSkip}
      />,
    );
    expect(await screen.findByText('Send a link when they comment')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('onboarding-go-live'));
    fireEvent.click(screen.getByTestId('onboarding-edit-first'));
    fireEvent.click(screen.getByTestId('onboarding-skip-final'));
    expect(onGoLive).toHaveBeenCalled();
    expect(onEditFirst).toHaveBeenCalled();
    expect(onSkip).toHaveBeenCalled();
  });

  it('uses the comments template and the generic line when the goal was skipped', async () => {
    renderWithProviders(
      <FirstAutomationStep
        goal={null}
        handle={null}
        busy={null}
        onGoLive={vi.fn()}
        onEditFirst={vi.fn()}
        onSkip={vi.fn()}
      />,
    );
    expect(
      await screen.findByText(
        'A good first one. Go live in one tap, or change it first.',
      ),
    ).toBeInTheDocument();
  });
});
