import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { tagTone } from '../../../../shared/tag-tones.ts';
import { ContactStrip } from './ContactStrip.tsx';

const contact = vi.hoisted(() => ({
  current: null as null | Record<string, unknown>,
}));
vi.mock('../../../shared/hooks/useInbox/index.ts', () => ({
  useConversationContact: () => ({ data: contact.current }),
  useTagColors: () => ({ data: [{ tag: 'lead', color: 'green' }] }),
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
    renderWithProviders(<ContactStrip contactId="ct_1" accountId="acc_1" />);
    expect(await screen.findByTestId('inbox-contact-strip')).toBeInTheDocument();
    expect(screen.getByText('reel')).toBeInTheDocument();
    expect(screen.getByText('hello@craftlab.io')).toBeInTheDocument();
    expect(screen.getByText(/Reel → free checklist/)).toBeInTheDocument();
  });

  it('tones a tag as the audience does: its picked colour, else its name (D121)', async () => {
    contact.current = { id: 'ct_4', email: null, phone: null, tags: ['reel', 'lead'] };
    renderWithProviders(<ContactStrip contactId="ct_4" accountId="acc_1" />);
    expect((await screen.findByText('lead')).parentElement?.className).toContain(
      TONE_CLASSES.sage.surface.split(' ')[0],
    );
    const reelTone = tagTone({ tag: 'reel' });
    expect(screen.getByText('reel').parentElement?.className).toContain(
      TONE_CLASSES[reelTone].surface.split(' ')[0],
    );
  });

  it('says Not shared without an email or phone, and renders nothing before load', async () => {
    contact.current = { id: 'ct_2', email: null, phone: null, tags: [] };
    const { unmount } = renderWithProviders(
      <ContactStrip contactId="ct_2" accountId="acc_1" />,
    );
    expect(await screen.findByText('Not shared')).toBeInTheDocument();
    unmount();
    contact.current = null;
    renderWithProviders(<ContactStrip contactId="ct_3" accountId="acc_1" />);
    expect(screen.queryByTestId('inbox-contact-strip')).not.toBeInTheDocument();
  });
});
