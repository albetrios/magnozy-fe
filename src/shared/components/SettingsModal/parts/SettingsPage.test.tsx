import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { settingsTileTone } from './settings-tile-tones.ts';
import { SettingsPageSection, SettingsRow, SettingsRows } from './SettingsPage.tsx';

describe('SettingsPage parts', () => {
  it('names a section by its title', () => {
    render(
      <SettingsPageSection title="Passkeys" description="Sign in without a code.">
        <p>body</p>
      </SettingsPageSection>,
    );
    expect(screen.getByRole('region', { name: 'Passkeys' })).toBeInTheDocument();
  });

  it('renders a row with its actions', () => {
    render(
      <SettingsRows>
        <SettingsRow
          title="MacBook"
          sub="Active now"
          actions={<button type="button">Sign out</button>}
        />
      </SettingsRows>,
    );
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
  });

  it('wraps the tile palette', () => {
    expect(settingsTileTone(5)).toBe(settingsTileTone(0));
  });
});
