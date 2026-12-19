import { waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import type * as MfaApi from '@/shared/api/mfa-api.ts';
import type * as AuthService from '@/shared/auth/service.ts';
import type * as ErrorHandler from '@/shared/errors/errorHandler.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { RouteErrorBoundary } from './RouteErrorBoundary.tsx';

const { logoutMock, getMfaStatusMock, reportErrorMock } = vi.hoisted(() => ({
  logoutMock: vi.fn(() => Promise.resolve()),
  getMfaStatusMock: vi.fn(() => Promise.resolve(false)),
  reportErrorMock: vi.fn(),
}));

vi.mock('@/shared/auth/service.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof AuthService>()),
  logout: logoutMock,
}));

vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof ErrorHandler>()),
  reportError: reportErrorMock,
}));

// The 2FA read itself (`GET /auth/me/mfa`); the hook and its cache are the real ones.
vi.mock('@/shared/api/mfa-api.ts', async (importOriginal) => ({
  ...(await importOriginal<typeof MfaApi>()),
  getMfaStatus: getMfaStatusMock,
}));

beforeEach(() => {
  logoutMock.mockReset();
  logoutMock.mockResolvedValue(undefined);
  reportErrorMock.mockReset();
  getMfaStatusMock.mockReset();
  getMfaStatusMock.mockResolvedValue(false);
});

/** magnozy-be's answer for a workspace whose owner requires 2FA this session has not proved (C4). */
function twoFactorRequired(): HttpError {
  return new HttpError('Forbidden', 403, '/api/v1/auth/switch-to-organization', 'POST', {
    error: {
      code: 'FORBIDDEN',
      reason: 'mfa_required',
      detail: 'This organization requires two-factor authentication.',
    },
  });
}

function renderBoundary(error: unknown, reset = vi.fn(), initialEntries = ['/']) {
  return {
    reset,
    ...renderWithProviders(
      <RouteErrorBoundary
        error={error as Error}
        reset={reset}
        info={{ componentStack: '' }}
      />,
      { initialEntries },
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

  describe('a workspace that requires two-factor authentication (403 mfa_required, #28)', () => {
    it('says so and opens Settings → Security, never the generic failure', async () => {
      const user = userEvent.setup();
      const { findByTestId, getByRole, queryByTestId, router } = renderBoundary(
        twoFactorRequired(),
        vi.fn(),
        ['/?view=team'],
      );
      // A 403 — the no-access mood, in this screen's own words.
      expect(await findByTestId('route-error-two-factor')).toHaveAttribute(
        'data-mood',
        'noAccess',
      );
      expect(
        getByRole('heading', { name: 'This workspace needs two-factor authentication' }),
      ).toBeInTheDocument();
      expect(queryByTestId('route-error-boundary')).not.toBeInTheDocument();
      expect(queryByTestId('route-error-two-factor-sign-in')).not.toBeInTheDocument();
      await user.click(await findByTestId('route-error-two-factor-set-up'));
      await waitFor(() =>
        expect(router.state.location.hash).toBe('settings/account/security'),
      );
      // Over the same page: closing Settings comes back to exactly where it opened.
      expect(router.state.location.searchStr).toBe('?view=team');
    });

    it('opens the workspace again as soon as 2FA is set up', async () => {
      const { reset, findByTestId, queryClient } = renderBoundary(twoFactorRequired());
      await findByTestId('route-error-two-factor-set-up');
      await waitFor(() => expect(getMfaStatusMock).toHaveBeenCalledTimes(1));
      expect(reset).not.toHaveBeenCalled();
      // Confirming the new app refreshes the 2FA read (`useConfirmMfaEnrollment`'s invalidation).
      getMfaStatusMock.mockResolvedValue(true);
      await queryClient.invalidateQueries({ queryKey: ['auth', 'mfa'] });
      await waitFor(() => expect(reset).toHaveBeenCalledTimes(1));
    });

    it('with 2FA already on, offers to sign in again with it — nothing in Settings proves it', async () => {
      getMfaStatusMock.mockResolvedValue(true);
      const user = userEvent.setup();
      const { reset, findByTestId, getByText, queryByTestId } =
        renderBoundary(twoFactorRequired());
      await user.click(await findByTestId('route-error-two-factor-sign-in'));
      expect(logoutMock).toHaveBeenCalledTimes(1);
      expect(getByText(/Yours is on, but this sign-in skipped it/)).toBeInTheDocument();
      expect(queryByTestId('route-error-two-factor-set-up')).not.toBeInTheDocument();
      // On from the first read: nothing was just set up, so the route is not asked again.
      expect(reset).not.toHaveBeenCalled();
    });

    it('a sign-out that throws is reported and the button comes back', async () => {
      getMfaStatusMock.mockResolvedValue(true);
      const failure = new Error('storage unavailable');
      logoutMock.mockRejectedValueOnce(failure);
      const user = userEvent.setup();
      const { findByTestId } = renderBoundary(twoFactorRequired());
      const signIn = await findByTestId('route-error-two-factor-sign-in');
      await user.click(signIn);
      await waitFor(() =>
        expect(reportErrorMock).toHaveBeenCalledWith(failure, {
          scope: 'route-error.two-factor-sign-out',
        }),
      );
      await waitFor(() => expect(signIn).toBeEnabled());
    });

    it('another 403 stays the generic failure', async () => {
      const refused = new HttpError('Forbidden', 403, '/api/v1/app/automations', 'GET', {
        error: { reason: 'missing_permission' },
      });
      const { findByTestId, queryByTestId } = renderBoundary(refused);
      expect(await findByTestId('route-error-boundary')).toHaveAttribute(
        'data-mood',
        'error',
      );
      expect(queryByTestId('route-error-two-factor')).not.toBeInTheDocument();
    });

    it('has no a11y violations', async () => {
      const { container, findByTestId } = renderBoundary(twoFactorRequired());
      await findByTestId('route-error-two-factor');
      expect(await axe(container)).toHaveNoViolations();
    });
  });
});
