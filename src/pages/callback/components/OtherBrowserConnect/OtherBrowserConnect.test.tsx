import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { OtherBrowserConnect } from './OtherBrowserConnect.tsx';

describe('OtherBrowserConnect', () => {
  it('says the grant worked, focuses its heading and offers Open meepzo', async () => {
    renderWithProviders(<OtherBrowserConnect />);
    const heading = await screen.findByRole('heading', {
      name: 'Instagram said yes. Choose accounts in meepzo.',
    });
    expect(heading).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Open meepzo' })).toHaveAttribute(
      'href',
      '/',
    );
    expect(screen.getByText('You can also just close this tab.')).toBeInTheDocument();
  });
});
