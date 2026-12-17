import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { RouteErrorBoundary } from './RouteErrorBoundary.tsx';

function renderBoundary(error: unknown, reset = vi.fn()) {
  return {
    reset,
    ...renderWithProviders(
      <RouteErrorBoundary
        error={error as Error}
        reset={reset}
        info={{ componentStack: '' }}
      />,
    ),
  };
}

describe('RouteErrorBoundary', () => {
  it('draws the error mood in place, in our own words, never the thrown message', async () => {
    const { findByTestId, queryByText, getByRole } = renderBoundary(
      new Error('island exploded'),
    );
    expect(await findByTestId('route-error-boundary')).toHaveAttribute(
      'data-mood',
      'error',
    );
    expect(getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(queryByText('island exploded')).not.toBeInTheDocument();
  });

  it('Reload resets the route', async () => {
    const user = userEvent.setup();
    const { reset, findByTestId } = renderBoundary(new Error('boom'));
    await user.click(await findByTestId('route-error-retry'));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it('offers the way back to automations', async () => {
    useAuthStore.setState({ isAuthenticated: true });
    try {
      const { findByRole } = renderBoundary(new Error('boom'));
      expect(await findByRole('link', { name: 'Back to automations' })).toHaveAttribute(
        'href',
        '/',
      );
    } finally {
      useAuthStore.setState({ isAuthenticated: false });
    }
  });

  it('offers the way back to sign in when signed out', async () => {
    const { findByTestId } = renderBoundary(new Error('boom'));
    const home = await findByTestId('route-error-home');
    expect(home).toHaveTextContent('Back to sign in');
    expect(home).toHaveAttribute('href', '/login');
  });

  it('has no a11y violations', async () => {
    const { container, findByTestId } = renderBoundary(new Error('boom'));
    await findByTestId('route-error-boundary');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('waits out a 429 with the too-many-requests notice, then loads the route again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const error = new HttpError('slow down', 429, '/api/v1/app/automations', 'GET', {
      error: { retry_after: 2 },
    });
    const { reset, findByTestId } = renderBoundary(error);
    expect(await findByTestId('rate-limit-notice')).toHaveTextContent('2 seconds');
    expect(reset).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2100);
    expect(reset).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });
});
