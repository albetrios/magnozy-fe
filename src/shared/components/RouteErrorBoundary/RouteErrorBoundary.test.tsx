import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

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
    const { findByRole } = renderBoundary(new Error('boom'));
    expect(await findByRole('link', { name: 'Back to automations' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('has no a11y violations', async () => {
    const { container, findByTestId } = renderBoundary(new Error('boom'));
    await findByTestId('route-error-boundary');
    expect(await axe(container)).toHaveNoViolations();
  });
});
