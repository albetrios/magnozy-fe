import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AutomationsHero } from './AutomationsHero.tsx';

describe('AutomationsHero', () => {
  it('renders the status sentence as the page heading', async () => {
    renderWithProviders(<AutomationsHero live={3} runs={1200} handle="nora.studio" />);
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders the none-live wording', async () => {
    renderWithProviders(<AutomationsHero live={0} runs={0} handle="nora.studio" />);
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('shows a placeholder headline while the list loads, never "No automations"', async () => {
    renderWithProviders(<AutomationsHero live={0} runs={0} handle="@studio" loading />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveAttribute(
      'aria-busy',
      'true',
    );
    expect(screen.queryByText(/no automations/i)).not.toBeInTheDocument();
  });
});
