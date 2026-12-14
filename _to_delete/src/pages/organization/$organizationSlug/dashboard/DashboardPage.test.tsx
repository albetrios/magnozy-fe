import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { DashboardPage } from './DashboardPage.tsx';

describe('DashboardPage', () => {
  it('renders the page container', async () => {
    renderWithProviders(<DashboardPage />);
    expect(await screen.findByTestId('dashboard-page')).toBeInTheDocument();
  });

  it('names the page in its level-one heading', async () => {
    renderWithProviders(<DashboardPage />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<DashboardPage />);
    await screen.findByTestId('dashboard-page');
    expect(await axe(container)).toHaveNoViolations();
  });
});
