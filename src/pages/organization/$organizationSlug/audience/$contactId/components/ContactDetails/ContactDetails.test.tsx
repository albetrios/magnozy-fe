import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactDetailFixture } from '../../../shared/audience.fixtures.ts';
import { ContactDetails } from './ContactDetails.tsx';

describe('ContactDetails', () => {
  it('offers Copy only for a shared value', async () => {
    renderWithProviders(<ContactDetails contact={contactDetailFixture()} />);
    expect(await screen.findByTestId('contact-copy-email')).toBeInTheDocument();
    expect(screen.queryByTestId('contact-copy-phone')).not.toBeInTheDocument();
  });
});
