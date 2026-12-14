import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { IntroStage } from './IntroStage.tsx';

describe('IntroStage', () => {
  it('starts the Meta login', async () => {
    const onStart = vi.fn();
    renderWithProviders(
      <IntroStage going={false} onStart={onStart} onDifferentLogin={vi.fn()} />,
    );
    fireEvent.click(await screen.findByTestId('connect-start'));
    expect(onStart).toHaveBeenCalled();
  });

  it('is busy while leaving for Meta, keeping focus but not starting twice', async () => {
    const onStart = vi.fn();
    renderWithProviders(
      <IntroStage going onStart={onStart} onDifferentLogin={vi.fn()} />,
    );
    const start = await screen.findByTestId('connect-start');
    expect(start).toHaveAttribute('aria-busy', 'true');
    expect(start).toBeEnabled();
    fireEvent.click(start);
    expect(onStart).not.toHaveBeenCalled();
  });

  it('speaks the add-another copy with the account count', async () => {
    renderWithProviders(
      <IntroStage
        going={false}
        connectedCount={3}
        onStart={vi.fn()}
        onDifferentLogin={vi.fn()}
      />,
    );
    expect(await screen.findByText('Share more accounts from Meta')).toBeInTheDocument();
    expect(screen.getByText(/3 accounts connected/)).toBeInTheDocument();
  });
});
