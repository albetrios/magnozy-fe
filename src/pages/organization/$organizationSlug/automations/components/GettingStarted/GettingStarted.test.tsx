import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { GettingStarted } from './GettingStarted.tsx';

describe('GettingStarted', () => {
  it('counts the done steps and opens a step', async () => {
    const onStep = vi.fn();
    renderWithProviders(
      <GettingStarted
        done={{ connect: true, live: true, inbox: false, invite: false }}
        answering="answering"
        onStep={onStep}
        onTour={vi.fn()}
        onHide={vi.fn()}
      />,
    );
    expect(await screen.findByText('2 of 4 done')).toBeInTheDocument();
    await userEvent.click(screen.getByTestId('automations-getting-started-invite'));
    expect(onStep).toHaveBeenCalledWith('invite');
  });
});
