import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { AutomationIdLayout } from './AutomationIdLayout.tsx';

describe('AutomationIdLayout', () => {
  it('renders its outlet frame', async () => {
    renderWithProviders(<AutomationIdLayout />);
    expect(await screen.findByTestId('automation-outlet')).toBeInTheDocument();
  });
});
