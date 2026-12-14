import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ViewerBanner } from './ViewerBanner.tsx';

describe('ViewerBanner', () => {
  it('says the builder is read-only', async () => {
    renderWithProviders(<ViewerBanner />);
    expect(await screen.findByTestId('builder-viewer-banner')).toBeInTheDocument();
  });
});
