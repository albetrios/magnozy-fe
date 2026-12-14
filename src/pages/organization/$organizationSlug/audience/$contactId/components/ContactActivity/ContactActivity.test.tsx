import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactDetailFixture } from '../../../shared/audience.fixtures.ts';
import { ContactActivity } from './ContactActivity.tsx';

describe('ContactActivity', () => {
  it('names the source automation and shows the counts', async () => {
    renderWithProviders(<ContactActivity contact={contactDetailFixture()} />);
    expect(await screen.findByText('Price reply')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
  });
});
