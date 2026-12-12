import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { StepRail } from './StepRail.tsx';

describe('StepRail', () => {
  it('jumps to a step and marks the current one', async () => {
    const onJump = vi.fn();
    renderWithProviders(
      <StepRail
        steps={['keywords', 'messages']}
        current="messages"
        flagged={new Set()}
        onJump={onJump}
      />,
    );
    fireEvent.click(await screen.findByTestId('builder-step-keywords'));
    expect(onJump).toHaveBeenCalledWith('keywords');
    expect(screen.getByTestId('builder-step-messages')).toHaveAttribute(
      'aria-current',
      'step',
    );
  });
});
