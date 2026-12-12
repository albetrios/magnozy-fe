import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { BuilderSections } from './BuilderSections.tsx';

describe('BuilderSections', () => {
  it('renders the trigger card and one section per step', async () => {
    renderWithProviders(<BuilderSections steps={['keywords', 'messages']} />);
    expect(await screen.findByTestId('builder-section-trigger')).toBeInTheDocument();
    expect(screen.getByTestId('builder-section-keywords')).toBeInTheDocument();
    expect(screen.getByTestId('builder-section-messages')).toBeInTheDocument();
  });
});
