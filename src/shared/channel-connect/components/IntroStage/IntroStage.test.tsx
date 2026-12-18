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

  it('speaks the first-account copy when the workspace has no account (bug #1)', async () => {
    renderWithProviders(
      <IntroStage
        going={false}
        connectedCount={0}
        onStart={vi.fn()}
        onDifferentLogin={vi.fn()}
      />,
    );
    expect(
      await screen.findByText('Connect your first Instagram account'),
    ).toBeInTheDocument();
    expect(screen.getByText('Share accounts from Meta')).toBeInTheDocument();
    expect(screen.getByText('No accounts connected yet')).toBeInTheDocument();
    expect(screen.queryByText('Add another Instagram account')).not.toBeInTheDocument();
    expect(screen.queryByText(/no limit on your plan/)).not.toBeInTheDocument();
  });

  it('keeps the add-another copy and shows no count while the count is unknown', async () => {
    renderWithProviders(
      <IntroStage going={false} onStart={vi.fn()} onDifferentLogin={vi.fn()} />,
    );
    expect(await screen.findByText('Add another Instagram account')).toBeInTheDocument();
    expect(screen.queryByText(/connected/)).not.toBeInTheDocument();
  });
});
