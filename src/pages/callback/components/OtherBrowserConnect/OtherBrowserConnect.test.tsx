import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { OtherBrowserConnect } from './OtherBrowserConnect.tsx';

describe('OtherBrowserConnect', () => {
  it('says the grant needs a sign-in, focuses its heading and offers Sign in', async () => {
    renderWithProviders(<OtherBrowserConnect />);
    const heading = await screen.findByRole('heading', {
      name: 'Instagram said yes. Sign in to finish connecting.',
    });
    expect(heading).toHaveFocus();
    expect(screen.getByText(/choose Connect Instagram again/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in to magnozy' })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(
      screen.getByText(
        'Already signed in on another device? Connect Instagram there instead.',
      ),
    ).toBeInTheDocument();
  });
});
