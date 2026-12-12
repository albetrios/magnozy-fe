import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { APP_TITLE } from '@/lib/routes/page-head.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { Component as NotFoundPage } from './NotFoundPage.tsx';

describe('NotFoundPage', () => {
  beforeEach(() => {
    document.title = `Automations · ${APP_TITLE}`; // simulate a stale previous title
    useAuthStore.setState({ isAuthenticated: true });
  });

  it('is the 404 mood on the full-bleed canvas, with the theme toggle', async () => {
    renderWithProviders(<NotFoundPage />);
    expect(await screen.findByTestId('not-found-page')).toHaveClass('fixed', 'inset-0');
    expect(screen.getByTestId('status-notFound')).toHaveAttribute(
      'data-mood',
      'notFound',
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByTestId('theme-toggle')).toBeInTheDocument();
  });

  it('signed in, goes back to automations through the resolver', async () => {
    renderWithProviders(<NotFoundPage />);
    expect(await screen.findByTestId('status-primary')).toHaveAttribute('href', '/');
  });

  it('signed out, goes back to sign in', async () => {
    useAuthStore.setState({ isAuthenticated: false });
    renderWithProviders(<NotFoundPage />);
    expect(await screen.findByTestId('status-primary')).toHaveAttribute('href', '/login');
  });

  it('replaces a stale document title (guard-thrown notFound path)', async () => {
    renderWithProviders(<NotFoundPage />);
    await screen.findByTestId('not-found-page');
    expect(document.title).toBe(`Page not found · ${APP_TITLE}`);
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<NotFoundPage />);
    await screen.findByTestId('not-found-page');
    expect(await axe(container)).toHaveNoViolations();
  });
});
