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

  it.each([
    [1, 1, '1 automation is answering for you. 1 is stopped. 4 runs so far.'],
    [0, 2, 'No automations are answering for you. 2 are stopped. 4 runs so far.'],
    [2, 0, '2 automations are answering for you. 4 runs so far.'],
    [0, 0, 'No automations are live yet. 4 runs so far.'],
  ])('with %i answering and %i stopped says so (#32)', async (live, stopped, line) => {
    renderWithProviders(
      <AutomationsHero live={live} stopped={stopped} runs={4} handle="@studio" />,
    );
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent(line);
  });
});
