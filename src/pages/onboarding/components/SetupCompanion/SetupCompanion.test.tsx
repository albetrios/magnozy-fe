import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { trackStateOf } from '../../onboarding-flow.ts';
import { SetupCompanion } from './SetupCompanion.tsx';

describe('SetupCompanion', () => {
  it('marks the track done / current / next from the card step', () => {
    expect([0, 1, 2, 3].map((i) => trackStateOf(i, 'connect'))).toEqual([
      'done',
      'current',
      'next',
      'next',
    ]);
    expect(trackStateOf(2, 'goal')).toBe('current');
    expect(trackStateOf(3, 'first')).toBe('current');
  });

  it('lists what magnozy can do on step 1', async () => {
    renderWithProviders(
      <SetupCompanion
        step="connect"
        firstName="Nora"
        connection={null}
        workspaceName=""
        goal={null}
      />,
    );
    expect(await screen.findByTestId('onboarding-panel')).toBeInTheDocument();
    expect(screen.getByTestId('onboarding-how-switch')).toBeInTheDocument();
  });

  it('shows the setup so far from step 2', async () => {
    renderWithProviders(
      <SetupCompanion
        step="goal"
        firstName="Nora"
        connection={{ channelAccountId: 'cha_1', handle: '@nora', count: 1 }}
        workspaceName="Studio"
        goal="sell"
      />,
    );
    expect(await screen.findByText('@nora')).toBeInTheDocument();
    expect(screen.queryByTestId('onboarding-how-switch')).not.toBeInTheDocument();
  });
});
