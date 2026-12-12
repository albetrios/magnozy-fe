import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { reportError } from '@/shared/errors/errorHandler.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ErrorBoundary } from './ErrorBoundary.tsx';

vi.mock('@/shared/errors/errorHandler.ts', () => ({
  reportError: vi.fn(),
}));

describe('ErrorBoundary', () => {
  const renderBoundary = (error?: unknown) =>
    renderWithProviders(<ErrorBoundary error={error} />);

  it('a thrown 404 is the not-found mood, not reported', async () => {
    vi.mocked(reportError).mockClear();
    renderBoundary({ status: 404, statusText: 'Not Found' });
    expect(await screen.findByTestId('route-error-boundary')).toHaveClass('fixed');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(reportError).not.toHaveBeenCalled();
  });

  it('anything else is the error mood with Reload, and is reported', async () => {
    vi.mocked(reportError).mockClear();
    renderBoundary(new Error('Unexpected'));
    await screen.findByTestId('route-error-boundary');
    expect(
      screen.getByRole('heading', { level: 1, name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('error-reload')).toHaveTextContent('Reload');
    expect(screen.queryByText('Unexpected')).toBeNull();
    expect(reportError).toHaveBeenCalledTimes(1);
  });

  it('signed out, the way home is Back to sign in', async () => {
    renderBoundary(new Error('Unexpected'));
    expect(await screen.findByRole('link', { name: 'Back to sign in' })).toHaveAttribute(
      'href',
      '/login',
    );
  });

  it('has no accessibility violations', async () => {
    const { container } = renderBoundary({ status: 500 });
    await screen.findByTestId('route-error-boundary');
    expect(await axe(container)).toHaveNoViolations();
  });
});
