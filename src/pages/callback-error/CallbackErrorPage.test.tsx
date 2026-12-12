import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { CallbackErrorPage } from './CallbackErrorPage.tsx';

describe('CallbackErrorPage', () => {
  it('says the sign-in could not complete and focuses the heading', async () => {
    renderWithProviders(<CallbackErrorPage />);
    const heading = await screen.findByRole('heading', {
      level: 1,
      name: "Couldn't complete sign-in",
    });
    expect(heading).toHaveFocus();
    expect(
      screen.getByText('The provider cancelled or returned an error. You can try again.'),
    ).toBeInTheDocument();
  });

  it('has one way out, back to sign in', async () => {
    renderWithProviders(<CallbackErrorPage />);
    const back = await screen.findByTestId('callback-error-back');
    expect(back).toHaveAttribute('href', '/login');
    expect(back).toHaveTextContent('Back to sign in');
  });

  it('has no accessibility violations', async () => {
    const { container } = renderWithProviders(<CallbackErrorPage />);
    await screen.findByTestId('callback-error-page');
    expect(await axe(container)).toHaveNoViolations();
  });
});
