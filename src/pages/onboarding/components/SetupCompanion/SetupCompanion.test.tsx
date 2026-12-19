import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { trackStateOf } from '../../onboarding-flow.ts';
import { SetupCompanion } from './SetupCompanion.tsx';

describe('SetupCompanion', () => {
  it('marks the track done / current / next from the card step', () => {
    expect(
      [0, 1, 2, 3].map((index) =>
        trackStateOf({ index, step: 'connect', connected: false }),
      ),
    ).toEqual(['done', 'current', 'next', 'next']);
    expect(trackStateOf({ index: 2, step: 'goal', connected: true })).toBe('current');
    expect(trackStateOf({ index: 3, step: 'first', connected: true })).toBe('current');
  });

  it('marks Connect Instagram skipped once passed with no account (Round 2 #3)', () => {
    const states = (connected: boolean) =>
      [0, 1, 2, 3].map((index) => trackStateOf({ index, step: 'first', connected }));
    expect(states(false)).toEqual(['done', 'skipped', 'done', 'current']);
    expect(states(true)).toEqual(['done', 'done', 'done', 'current']);
  });

  it('says Skipped, with no tick, beside a skipped Connect Instagram', async () => {
    renderWithProviders(
      <SetupCompanion
        step="goal"
        firstName="Nora"
        connection={null}
        workspaceName="Studio"
        goal={null}
      />,
    );
    const track = within(await screen.findByRole('list', { name: 'Setup steps' }));
    const [account, instagram] = track.getAllByRole('listitem');
    expect(instagram).toHaveAttribute('data-state', 'skipped');
    expect(instagram).toHaveTextContent('Connect Instagram');
    expect(instagram).toHaveTextContent('Skipped');
    expect(instagram).not.toHaveTextContent('Done');
    expect(instagram?.querySelector('.lucide-check')).toBeNull();
    expect(account).toHaveAttribute('data-state', 'done');
    expect(account?.querySelector('.lucide-check')).not.toBeNull();
    // The setup card agrees: no Instagram connected.
    expect(screen.getByText('Instagram not connected')).toBeInTheDocument();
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
