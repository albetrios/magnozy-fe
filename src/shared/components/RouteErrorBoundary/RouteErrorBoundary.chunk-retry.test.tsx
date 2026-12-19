import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type * as LoadNamespace from '@/lib/i18n/load-namespace.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import type * as ErrorHandler from '@/shared/errors/errorHandler.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { RouteErrorBoundary } from './RouteErrorBoundary.tsx';

const { reportErrorMock, failNextSettingsLoad } = vi.hoisted(() => ({
  reportErrorMock: vi.fn(),
  failNextSettingsLoad: { current: false },
}));

// The 2FA screen's load (its copy, `settings`) fails once — a flaky network on the way in.
// Its own file: the loader is module-scoped, and a screen another test loaded never refetches.
vi.mock('@/lib/i18n/load-namespace.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof LoadNamespace>();
  return {
    ...actual,
    ensureNamespace: (...args: Parameters<typeof actual.ensureNamespace>) => {
      if (args[1] === I18N_NAMESPACES.settings && failNextSettingsLoad.current) {
        failNextSettingsLoad.current = false;
        return Promise.reject(new Error('Failed to fetch'));
      }
      return actual.ensureNamespace(...args);
    },
  };
});
vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof ErrorHandler>()),
  reportError: reportErrorMock,
}));
vi.mock('@/shared/api/mfa-api.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  getMfaStatus: () => Promise.resolve(false),
}));

describe('RouteErrorBoundary — the 2FA screen fails to load (#28)', () => {
  it('shows the error mood, and its Reload fetches the screen again', async () => {
    failNextSettingsLoad.current = true;
    const reset = vi.fn();
    const user = userEvent.setup();
    const forbidden = new HttpError('Forbidden', 403, '/api/v1/x', 'POST', {
      error: { reason: 'mfa_required' },
    });
    const { findByTestId } = renderWithProviders(
      <RouteErrorBoundary
        error={forbidden}
        reset={reset}
        info={{ componentStack: '' }}
      />,
    );

    expect(await findByTestId('route-error-boundary')).toHaveAttribute(
      'data-mood',
      'error',
    );
    expect(reportErrorMock).toHaveBeenCalledWith(expect.any(Error), {
      scope: 'route-error.two-factor-screen',
    });

    await user.click(await findByTestId('route-error-retry'));
    expect(await findByTestId('route-error-two-factor')).toHaveAttribute(
      'data-mood',
      'noAccess',
    );
    // The screen came back without asking the route again.
    expect(reset).not.toHaveBeenCalled();
  });
});
