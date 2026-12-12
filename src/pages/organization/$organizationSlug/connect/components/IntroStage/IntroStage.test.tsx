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

  it('is busy while leaving for Meta', async () => {
    renderWithProviders(
      <IntroStage going onStart={vi.fn()} onDifferentLogin={vi.fn()} />,
    );
    expect(await screen.findByTestId('connect-start')).toBeDisabled();
  });
});
