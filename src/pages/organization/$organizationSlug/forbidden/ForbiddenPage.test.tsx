import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

const { logoutMock } = vi.hoisted(() => ({
  logoutMock: vi.fn(() => new Promise<void>(() => undefined)),
}));
vi.mock('@/shared/auth/service.ts', () => ({ logout: logoutMock }));

import { ForbiddenPage } from './ForbiddenPage.tsx';

describe('ForbiddenPage', () => {
  it('is the no-access mood with a way home', async () => {
    renderWithProviders(<ForbiddenPage />);
    expect(await screen.findByTestId('forbidden-page')).toBeInTheDocument();
    expect(screen.getByTestId('status-noAccess')).toHaveAttribute(
      'data-mood',
      'noAccess',
    );
    expect(
      screen.getByRole('heading', { level: 1, name: "You don't have access" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('status-primary')).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<ForbiddenPage />);
    await screen.findByTestId('forbidden-page');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('sends one logout for a double-clicked Sign out', async () => {
    logoutMock.mockClear();
    renderWithProviders(<ForbiddenPage />);
    const button = await screen.findByTestId('forbidden-sign-out');

    act(() => {
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      button.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });

    expect(logoutMock).toHaveBeenCalledTimes(1);
    expect(button).toBeDisabled();
  });

  it('offers a Sign out escape so the page is never a dead-end', async () => {
    logoutMock.mockClear();
    const user = userEvent.setup();
    renderWithProviders(<ForbiddenPage />);
    await user.click(await screen.findByTestId('forbidden-sign-out'));
    expect(logoutMock).toHaveBeenCalledTimes(1);
  });
});
