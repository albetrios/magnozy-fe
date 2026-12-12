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
});
