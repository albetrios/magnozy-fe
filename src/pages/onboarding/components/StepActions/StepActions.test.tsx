import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StepActions } from './StepActions.tsx';

describe('StepActions', () => {
  it('renders the step actions in the sticky-on-phone action bar', () => {
    render(
      <StepActions>
        <button type="button">Continue</button>
      </StepActions>,
    );
    const button = screen.getByRole('button', { name: 'Continue' });
    const bar = button.parentElement;
    expect(bar).toHaveAttribute('data-slot', 'onboarding-actions');
    expect(bar?.className).toContain('max-md:sticky');
    expect(bar?.className).toContain('safe-area-inset-bottom');
  });
});
