import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { loadAuthLegalDialog } from './auth-legal-dialog-loader.ts';
import { AuthLegalNotice } from './AuthLegalNotice.tsx';

describe('AuthLegalNotice', () => {
  it('fetches the dialog only once a link is reached', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AuthLegalNotice />);
    const terms = await screen.findByTestId('auth-legal-terms');
    expect(loadAuthLegalDialog.peek()).toBeUndefined();
    await user.hover(terms);
    await waitFor(() => expect(loadAuthLegalDialog.peek()).toBeDefined());
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('says what continuing agrees to, with both documents as buttons', async () => {
    renderWithProviders(<AuthLegalNotice />);
    const line = await screen.findByTestId('auth-legal-line');
    expect(line).toHaveTextContent(
      'By continuing you agree to our Terms and Privacy policy.',
    );
    expect(within(line).getByRole('button', { name: 'Terms' })).toBeInTheDocument();
    expect(
      within(line).getByRole('button', { name: 'Privacy policy' }),
    ).toBeInTheDocument();
  });

  it('opens the terms in place and closes them with Done', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AuthLegalNotice />);
    await user.click(await screen.findByTestId('auth-legal-terms'));
    const dialog = await screen.findByRole('dialog', { name: 'Terms of service' });
    expect(within(dialog).getByText('Last updated 1 December 2026')).toBeInTheDocument();
    expect(within(dialog).getByText('Fair use.')).toBeInTheDocument();
    await user.click(within(dialog).getByTestId('auth-legal-done'));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('closes with Escape and opens again', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AuthLegalNotice />);
    await user.click(await screen.findByTestId('auth-legal-terms'));
    await screen.findByRole('dialog', { name: 'Terms of service' });
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await user.click(screen.getByTestId('auth-legal-privacy'));
    expect(
      await screen.findByRole('dialog', { name: 'Privacy policy' }),
    ).toBeInTheDocument();
  });

  it('opens the privacy policy', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AuthLegalNotice />);
    await user.click(await screen.findByTestId('auth-legal-privacy'));
    const dialog = await screen.findByRole('dialog', { name: 'Privacy policy' });
    expect(within(dialog).getByText('What we never see.')).toBeInTheDocument();
  });
});
