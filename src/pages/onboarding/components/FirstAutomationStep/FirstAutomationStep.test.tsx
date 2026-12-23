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
        goal="support"
        handle="@nora"
        busy={null}
        onGoLive={onGoLive}
        onEditFirst={onEditFirst}
        onSkip={onSkip}
      />,
    );
    expect(await screen.findByText('Welcome new DMs')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('onboarding-go-live'));
    fireEvent.click(screen.getByTestId('onboarding-edit-first'));
    fireEvent.click(screen.getByTestId('onboarding-skip-final'));
    expect(onGoLive).toHaveBeenCalled();
    expect(onEditFirst).toHaveBeenCalled();
    expect(onSkip).toHaveBeenCalled();
    expect(screen.queryByTestId('onboarding-add-link')).not.toBeInTheDocument();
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
      await screen.findByText('A good first one. Add your link, then go live.'),
    ).toBeInTheDocument();
  });

  it.each(['comments', 'sell'] as const)(
    'asks for the link the %s reply promises instead of going live (#16)',
    async (goal) => {
      const onGoLive = vi.fn();
      const onEditFirst = vi.fn();
      renderWithProviders(
        <FirstAutomationStep
          goal={goal}
          handle="@nora"
          busy={null}
          onGoLive={onGoLive}
          onEditFirst={onEditFirst}
          onSkip={vi.fn()}
        />,
      );
      fireEvent.click(await screen.findByRole('button', { name: 'Add your link' }));
      expect(onEditFirst).toHaveBeenCalledTimes(1);
      expect(onGoLive).not.toHaveBeenCalled();
      expect(screen.queryByTestId('onboarding-go-live')).not.toBeInTheDocument();
      expect(screen.queryByTestId('onboarding-edit-first')).not.toBeInTheDocument();
      expect(screen.getByTestId('onboarding-skip-final')).toBeInTheDocument();
      expect(screen.getByText(/Add your link, then go live\.$/)).toBeInTheDocument();
      expect(screen.queryByText(/one tap/)).not.toBeInTheDocument();
    },
  );
});
