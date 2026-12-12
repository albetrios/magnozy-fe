import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AutomationsPage } from './AutomationsPage.tsx';

describe('AutomationsPage', () => {
  it('renders the page container', async () => {
    renderWithProviders(<AutomationsPage />);
    expect(await screen.findByTestId('automations-page')).toBeInTheDocument();
  });

  it('names the page in its level-one heading', async () => {
    renderWithProviders(<AutomationsPage />);
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Automations' }),
    ).toBeInTheDocument();
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<AutomationsPage />);
    await screen.findByTestId('automations-page');
    expect(await axe(container)).toHaveNoViolations();
  });
});
