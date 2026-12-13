import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { ContactStrip } from './ContactStrip.tsx';

const contact = vi.hoisted(() => ({
  current: null as null | Record<string, unknown>,
}));
vi.mock('../../../shared/hooks/useInbox/index.ts', () => ({
  useConversationContact: () => ({ data: contact.current }),
}));

describe('ContactStrip', () => {
  it('shows the tags, the email and where they came from', async () => {
    contact.current = {
      id: 'ct_1',
      email: 'hello@craftlab.io',
      phone: null,
      tags: ['reel', 'lead'],
      first_automation: { id: 'au_1', name: 'Reel → free checklist' },
    };
    renderWithProviders(<ContactStrip contactId="ct_1" />);
    expect(await screen.findByTestId('inbox-contact-strip')).toBeInTheDocument();
    expect(screen.getByText('reel')).toBeInTheDocument();
    expect(screen.getByText('hello@craftlab.io')).toBeInTheDocument();
    expect(screen.getByText(/Reel → free checklist/)).toBeInTheDocument();
  });

  it('says Not shared without an email or phone, and renders nothing before load', async () => {
    contact.current = { id: 'ct_2', email: null, phone: null, tags: [] };
    const { unmount } = renderWithProviders(<ContactStrip contactId="ct_2" />);
    expect(await screen.findByText('Not shared')).toBeInTheDocument();
    unmount();
    contact.current = null;
    renderWithProviders(<ContactStrip contactId="ct_3" />);
    expect(screen.queryByTestId('inbox-contact-strip')).not.toBeInTheDocument();
  });
});
