import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CreatorPill } from './CreatorPill.tsx';

describe('CreatorPill', () => {
  it('reads "Creator" as a pill the Sharp shape can square', async () => {
    renderWithProviders(<CreatorPill testId="builder-email-creator" />);
    const pill = await screen.findByTestId('builder-email-creator');
    expect(pill).toHaveTextContent('Creator');
    expect(pill).toHaveAttribute('data-slot', 'pill');
  });
});
