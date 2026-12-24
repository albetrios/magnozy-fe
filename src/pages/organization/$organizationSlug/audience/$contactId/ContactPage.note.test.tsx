import { QueryClient } from '@tanstack/react-query';
import type * as TanstackRouter from '@tanstack/react-router';
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { contactDetailFixture } from '../shared/audience.fixtures.ts';
import { type ContactPatch, getContact, updateContact } from '../shared/audience-api.ts';
import { audienceQueryKeys } from '../shared/audience-query-keys.ts';
import { ContactPage } from './ContactPage.tsx';

vi.mock('@tanstack/react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof TanstackRouter>()),
  useParams: () => ({ organizationSlug: 'acme', contactId: shown.contactId }),
}));
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => []),
}));

const { notify, server, shown } = vi.hoisted(() => ({
  /** The contact the URL names. */
  shown: { contactId: 'ct_1' },
  notify: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
  /** The stored contact; every write moves its version, as magnozy-be does. */
  server: {
    note: null as string | null,
    version: 1,
    patches: [] as unknown[],
    saved: [] as [string, unknown][],
  },
}));
vi.mock('@/shared/notify/index.ts', async (original) => ({
  ...(await original<object>()),
  notify,
}));

const versionTime = () => `2026-12-23T09:00:0${String(server.version)}Z`;
const stored = () =>
  contactDetailFixture({ note: server.note, updated_at: versionTime() });

vi.mock('../shared/audience-api.ts', () => ({
  getContact: vi.fn(async (id: string) => ({ ...stored(), id })),
  listContactTags: vi.fn(async () => []),
  listContactProperties: vi.fn(async () => []),
  updateContact: vi.fn(async (id: string, patch: ContactPatch) => {
    server.patches.push(patch);
    server.saved.push([id, patch.note]);
    if (patch.expected_updated_at !== versionTime()) {
      if (patch.expected_updated_at !== undefined) {
        throw new HttpError('changed', 409, '/app/contacts/ct_1', 'PATCH', {
          error: { reason: 'record_changed' },
        });
      }
    }
    if (patch.note !== undefined) server.note = patch.note;
    server.version += 1;
    return { ...stored(), id };
  }),
}));

const otherTabSaves = (note: string) => {
  server.note = note;
  server.version += 1;
};

/** The page with a way to another contact's URL that never closes the drawer. */
function JumpingPage() {
  const [, setJumps] = useState(0);
  return (
    <>
      <ContactPage />
      <button
        type="button"
        onClick={() => {
          shown.contactId = 'ct_2';
          setJumps((jumps) => jumps + 1);
        }}
      >
        jump to the other contact
      </button>
    </>
  );
}

async function typeNote(text: string) {
  const box = await screen.findByTestId('contact-note');
  fireEvent.change(box, { target: { value: text } });
  fireEvent.blur(box);
  return box;
}

describe('the private note in two tabs (Round 5 bug 8)', () => {
  beforeEach(() => {
    notify.error.mockReset();
    Object.assign(server, { note: null, version: 1, patches: [], saved: [] });
    shown.contactId = 'ct_1';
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

  it('saves a text typed for one contact on that contact, after a jump to another', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    for (const id of ['ct_1', 'ct_2']) {
      queryClient.setQueryData(audienceQueryKeys.contact('org_1', id), {
        ...stored(),
        id,
      });
    }
    renderWithProviders(<JumpingPage />, { queryClient });
    const box = await screen.findByTestId('contact-note');
    fireEvent.change(box, { target: { value: 'secret of one' } });
    fireEvent.click(screen.getByText('jump to the other contact'));
    await waitFor(() => expect(server.saved).toEqual([['ct_1', 'secret of one']]));
    expect(screen.getByTestId('contact-note')).toHaveValue('');
  });

  it('leaves the box alone when its own save comes back, a space at the end included', async () => {
    renderWithProviders(<ContactPage />);
    const box = await screen.findByTestId('contact-note');
    fireEvent.change(box, { target: { value: 'Asked about ' } });
    fireEvent.blur(box);
    await waitFor(() => expect(server.note).toBe('Asked about'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    expect(box).toHaveValue('Asked about ');
  });

  it('drops a read that started before its save and lands after it', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    renderWithProviders(<ContactPage />, { queryClient });
    const box = await typeNote('Hello');
    await waitFor(() => expect(server.note).toBe('Hello'));
    const old = { ...stored(), id: 'ct_1' };
    const answer = Promise.withResolvers<typeof old>();
    vi.mocked(getContact).mockReturnValueOnce(answer.promise);
    void queryClient.invalidateQueries({
      queryKey: audienceQueryKeys.contact('org_1', 'ct_1'),
    });
    await typeNote('Hello again');
    await waitFor(() => expect(server.note).toBe('Hello again'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    await act(async () => {
      answer.resolve(old);
      await answer.promise;
    });
    expect(box).toHaveValue('Hello again');
    await typeNote('Hello again, Riya');
    await waitFor(() => expect(server.note).toBe('Hello again, Riya'));
    expect(screen.queryByTestId('contact-note-changed')).not.toBeInTheDocument();
  });

  it('knows its own save again when the answer was lost on the way', async () => {
    renderWithProviders(<ContactPage />);
    await screen.findByTestId('contact-note');
    vi.mocked(updateContact).mockImplementationOnce(async () => {
      server.note = 'Asked about size M';
      server.version += 1;
      throw new Error('timeout');
    });
    await typeNote('Asked about size M');
    await waitFor(() => expect(server.note).toBe('Asked about size M'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    await typeNote('Asked about size M and L');
    await waitFor(() => expect(server.note).toBe('Asked about size M and L'));
    expect(screen.queryByTestId('contact-note-changed')).not.toBeInTheDocument();
  });

  /** The next save reaches the server, and its answer is lost. */
  const loseNextAnswer = () =>
    vi.mocked(updateContact).mockImplementationOnce(async (_id, patch) => {
      server.note = patch.note ?? null;
      server.version += 1;
      throw new Error('timeout');
    });

  it('takes a lost save back when the old text is typed again', async () => {
    server.note = 'old';
    renderWithProviders(<ContactPage />);
    await screen.findByTestId('contact-note');
    loseNextAnswer();
    await typeNote('secret');
    await waitFor(() => expect(server.note).toBe('secret'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    const box = await typeNote('old');
    await waitFor(() => expect(server.note).toBe('old'));
    expect(box).toHaveValue('old');
    expect(screen.queryByTestId('contact-note-changed')).not.toBeInTheDocument();
  });

  it('never puts a lost save back into a box typed in since', async () => {
    server.note = 'old';
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    renderWithProviders(<ContactPage />, { queryClient });
    const box = await screen.findByTestId('contact-note');
    loseNextAnswer();
    await typeNote('secret');
    await waitFor(() => expect(server.note).toBe('secret'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    fireEvent.change(box, { target: { value: 'old' } });
    await act(() => queryClient.invalidateQueries());
    await waitFor(() => expect(server.note).toBe('old'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    expect(box).toHaveValue('old');
  });

  it("still refuses to write over a teammate's note after a lost save", async () => {
    server.note = 'old';
    renderWithProviders(<ContactPage />);
    await screen.findByTestId('contact-note');
    loseNextAnswer();
    await typeNote('mine');
    await waitFor(() => expect(server.note).toBe('mine'));
    await waitFor(() => expect(screen.queryByText('Saving…')).not.toBeInTheDocument());
    otherTabSaves('VIP');
    await typeNote('mine again');
    expect(await screen.findByTestId('contact-note-changed')).toBeInTheDocument();
    expect(server.note).toBe('VIP');
  });

  it('follows a newer note in a box nobody typed in', async () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    renderWithProviders(<ContactPage />, { queryClient });
    const box = await screen.findByTestId('contact-note');
    otherTabSaves('VIP');
    await queryClient.invalidateQueries();
    await waitFor(() => expect(box).toHaveValue('VIP'));
  });
});
