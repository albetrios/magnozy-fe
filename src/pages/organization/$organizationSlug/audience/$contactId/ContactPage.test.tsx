import type * as TanstackRouter from '@tanstack/react-router';
import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactDetailFixture } from '../shared/audience.fixtures.ts';
import { ContactPage } from './ContactPage.tsx';

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof TanstackRouter>();
  return {
    ...actual,
    useParams: () => ({ organizationSlug: 'acme', contactId: 'ct_1' }),
  };
});

vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => []),
}));
vi.mock('../shared/audience-api.ts', () => ({
  getContact: vi.fn(async () => contactDetailFixture()),
  listContactTags: vi.fn(async () => []),
  listContactProperties: vi.fn(async () => []),
}));

describe('ContactPage', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('opens the drawer with the contact', async () => {
    renderWithProviders(<ContactPage />);
    expect(await screen.findByTestId('contact-drawer')).toBeInTheDocument();
    expect(await screen.findByText('@sunny')).toBeInTheDocument();
    expect(screen.getByText('sunny@example.com')).toBeInTheDocument();
  });

  it('offers the chat in the inbox', async () => {
    renderWithProviders(<ContactPage />);
    expect(await screen.findByTestId('contact-open-chat')).toBeInTheDocument();
  });
});
