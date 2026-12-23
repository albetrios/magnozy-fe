import type * as TanstackRouter from '@tanstack/react-router';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactDetailFixture } from '../shared/audience.fixtures.ts';
import type { ContactPatch } from '../shared/audience-api.ts';
import { ContactPage } from './ContactPage.tsx';

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof TanstackRouter>()),
  useParams: () => ({ organizationSlug: 'acme', contactId: 'ct_1' }),
}));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => []),
}));

const { notify, server } = vi.hoisted(() => ({
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  /** The stored contact; every write moves its version, as magnozy-be does. */
  server: { note: null as string | null, version: 1, patches: [] as unknown[] },
}));
vi.mock('@/shared/notify/index.ts', async (original) => ({
  ...(await original<object>()),
  notify,
}));

const versionTime = () => `2026-12-23T09:00:0${String(server.version)}Z`;
const stored = () =>
  contactDetailFixture({ note: server.note, updated_at: versionTime() });

vi.mock('../shared/audience-api.ts', () => ({
  getContact: vi.fn(async () => stored()),
  listContactTags: vi.fn(async () => []),
  listContactProperties: vi.fn(async () => []),
  updateContact: vi.fn(async (_id: string, patch: ContactPatch) => {
    server.patches.push(patch);
    if (patch.expected_updated_at !== versionTime()) {
      if (patch.expected_updated_at !== undefined) {
        throw new HttpError('changed', 409, '/app/contacts/ct_1', 'PATCH', {
          error: { reason: 'record_changed' },
        });
      }
    }
    if (patch.note !== undefined) server.note = patch.note;
    server.version += 1;
    return stored();
  }),
}));

const otherTabSaves = (note: string) => {
  server.note = note;
  server.version += 1;
};

async function typeNote(text: string) {
  const box = await screen.findByTestId('contact-note');
  fireEvent.change(box, { target: { value: text } });
  fireEvent.blur(box);
  return box;
}

describe('the private note in two tabs (Round 5 bug 8)', () => {
  beforeEach(() => {
    notify.error.mockReset();
    Object.assign(server, { note: null, version: 1, patches: [] });
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
  });

  it('refuses the second save, says so and keeps the typed text', async () => {
    renderWithProviders(<ContactPage />);
    await screen.findByTestId('contact-note');
    otherTabSaves('VIP: gave 20% discount');
    const box = await typeNote('Asked about size M');
    expect(await screen.findByTestId('contact-note-changed')).toHaveTextContent(
      'This note was changed in another tab.',
    );
    expect(box).toHaveValue('Asked about size M');
    expect(server.note).toBe('VIP: gave 20% discount');
    // Typing on never writes over it either.
    await typeNote('Asked about size M and L');
    expect(server.note).toBe('VIP: gave 20% discount');
  });

  it('saves over a contact that moved for another reason, with no warning', async () => {
    renderWithProviders(<ContactPage />);
    await screen.findByTestId('contact-note');
    server.version += 1;
    await typeNote('Asked about size M');
    await waitFor(() => expect(server.note).toBe('Asked about size M'));
    expect(screen.queryByTestId('contact-note-changed')).not.toBeInTheDocument();
  });

  it('saves one edit after another from one tab', async () => {
    renderWithProviders(<ContactPage />);
    await typeNote('first');
    await typeNote('first and second');
    await waitFor(() => expect(server.note).toBe('first and second'));
    expect(screen.queryByTestId('contact-note-changed')).not.toBeInTheDocument();
  });

  it('keeps the text for a copy when the drawer closed before the refusal', async () => {
    const { unmount } = renderWithProviders(<ContactPage />);
    const box = await screen.findByTestId('contact-note');
    otherTabSaves('VIP');
    fireEvent.change(box, { target: { value: 'Asked about size M' } });
    unmount();
    await waitFor(() =>
      expect(notify.error).toHaveBeenCalledWith(
        'This note was changed in another tab, so your text was not saved.',
        expect.objectContaining({ duration: Infinity }),
      ),
    );
    expect(server.note).toBe('VIP');
  });
});
