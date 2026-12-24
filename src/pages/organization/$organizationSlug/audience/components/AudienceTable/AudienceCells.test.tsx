import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactFixture } from '../../shared/audience.fixtures.ts';
import { ContactCell } from './AudienceCells.tsx';

describe('ContactCell avatar letter (Round 5 bug 15)', () => {
  it.each([
    ['🌸 Priya 🌸', '🌸'],
    ['प्रिया शर्मा', 'प'],
    ['Kavya Rao', 'K'],
  ])('%s shows %s', async (name, letter) => {
    renderWithProviders(
      <ContactCell
        contact={contactFixture({ full_name: name, profile_picture_url: null })}
      />,
    );
    expect(await screen.findByText(letter)).toBeInTheDocument();
  });
});
