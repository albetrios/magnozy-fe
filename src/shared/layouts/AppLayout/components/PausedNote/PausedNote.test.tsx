import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { PausedNote } from './PausedNote.tsx';

describe('PausedNote (AU-S1)', () => {
  it('says the account is paused, in words for screen readers, with a Resume link', async () => {
    renderWithProviders(<PausedNote accountId="cha_1" handle="@nora.studio" canResume />);
    const note = await screen.findByTestId('header-account-paused');
    expect(note).not.toHaveAttribute('aria-hidden');
    expect(note).toHaveTextContent('@nora.studio is paused: no automation answers.');
    const link = screen.getByRole('link', { name: 'Resume @nora.studio' });
    expect(link).toHaveTextContent('Resume');
    expect(link).toHaveAttribute(
      'href',
      expect.stringContaining('#settings/organization/connected-accounts/cha_1'),
    );
  });

  it('offers no link to a member who may not resume it', async () => {
    renderWithProviders(
      <PausedNote accountId="cha_1" handle="@nora.studio" canResume={false} />,
    );
    expect(await screen.findByTestId('header-account-paused')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
