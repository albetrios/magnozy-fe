import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  ResponsiveDrawer,
  ResponsiveDrawerContent,
} from '@/shared/components/ResponsiveDrawer/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactDetailFixture } from '../../../shared/audience.fixtures.ts';
import { ContactHeader } from './ContactHeader.tsx';

describe('ContactHeader', () => {
  it('titles the drawer with the handle and names the person', async () => {
    renderWithProviders(
      <ResponsiveDrawer open onOpenChange={() => undefined}>
        <ResponsiveDrawerContent>
          <ContactHeader contact={contactDetailFixture()} handle="@sunny" />
        </ResponsiveDrawerContent>
      </ResponsiveDrawer>,
    );
    expect(await screen.findByRole('heading', { name: '@sunny' })).toBeInTheDocument();
    expect(screen.getByText(/Sunny Day/)).toBeInTheDocument();
  });

  it('draws the whole emoji of a name that starts with one (Round 5 bug 15)', async () => {
    renderWithProviders(
      <ResponsiveDrawer open onOpenChange={() => undefined}>
        <ResponsiveDrawerContent>
          <ContactHeader
            contact={contactDetailFixture({
              full_name: '🌷 Anaya',
              profile_picture_url: null,
            })}
            handle="@anaya"
          />
        </ResponsiveDrawerContent>
      </ResponsiveDrawer>,
    );
    expect(await screen.findByText('🌷')).toBeInTheDocument();
  });
});
