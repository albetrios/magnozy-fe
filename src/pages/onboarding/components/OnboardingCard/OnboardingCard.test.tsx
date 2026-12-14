import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { OnboardingCard } from './OnboardingCard.tsx';

describe('OnboardingCard', () => {
  it('shows the progress, the kicker, Back and Skip', async () => {
    const onBack = vi.fn();
    const onSkip = vi.fn();
    renderWithProviders(
      <OnboardingCard
        progress={3}
        kicker="Step 2 of 4"
        onBack={onBack}
        onSkip={onSkip}
        stepKey="workspace"
      >
        <p>Body</p>
      </OnboardingCard>,
    );
    expect(await screen.findByTestId('onboarding-progress')).toHaveAttribute(
      'data-value',
      '3',
    );
    expect(screen.getByTestId('onboarding-progress')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(screen.getByText('Step 2 of 4')).toBeInTheDocument();
    fireEvent.click(screen.getByTestId('onboarding-back'));
    fireEvent.click(screen.getByTestId('onboarding-skip'));
    expect(onBack).toHaveBeenCalled();
    expect(onSkip).toHaveBeenCalled();
  });

  it('hides Skip when the step has none', async () => {
    renderWithProviders(
      <OnboardingCard progress={4} kicker="Step 4 of 4" onBack={vi.fn()} stepKey="first">
        <p>Body</p>
      </OnboardingCard>,
    );
    await screen.findByTestId('onboarding-back');
    expect(screen.queryByTestId('onboarding-skip')).not.toBeInTheDocument();
  });
});
