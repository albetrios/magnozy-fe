import { act, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import type * as NotifyModule from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { blankValues, valuesOf } from '../../broadcast-editor-model.ts';
import { broadcastFixture, segmentFixture } from '../../broadcasts.fixtures.ts';
import type { Broadcast, Segment } from '../../broadcasts-contracts.ts';
import { BroadcastEditor } from './BroadcastEditor.tsx';

const api = vi.hoisted(() => ({
  listSegments: vi.fn(async (): Promise<Segment[]> => []),
  segmentSelection: (segmentId: string) => ({ segment_id: segmentId }),
  listContactTags: vi.fn(async () => [{ tag: 'vip', contact_count: 3 }]),
  countAudience: vi.fn(async () => ({
    matched: 4,
    can_receive_now: 3,
    skipped_in_automation: 0,
    is_counting: false,
  })),
  createBroadcast: vi.fn(),
  updateBroadcast: vi.fn(),
  sendBroadcast: vi.fn(),
  cancelBroadcast: vi.fn(),
}));
vi.mock('../../broadcasts-api.ts', () => api);
// The send confirm reads the account's pause from the shell's account list (D9).
vi.mock('@/shared/api/channel-accounts-api.ts', () => ({
  listChannelAccounts: vi.fn(async () => [
    {
      id: 'cha_1',
      handle: 'sunny',
      status: 'connected',
      connectionId: 'chc_1',
      pictureUrl: null,
      isPaused: false,
    },
  ]),
}));

const toast = vi.hoisted(() => ({ error: vi.fn() }));
vi.mock('@/shared/notify/index.ts', async (importOriginal) => {
  const actual = await importOriginal<typeof NotifyModule>();
  return { ...actual, notify: { ...actual.notify, error: toast.error } };
});

function renderEditor(onClose = vi.fn()) {
  renderWithProviders(
    <BroadcastEditor
      testId="broadcast-create"
      original={null}
      initial={blankValues()}
      accountId="cha_1"
      handle="@sunny"
      onClose={onClose}
    />,
  );
  return onClose;
}

describe('BroadcastEditor', () => {
  // Every read is mocked above: no request reaches the network.
  let fetchSpy: ReturnType<typeof vi.spyOn<typeof globalThis, 'fetch'>>;
  afterEach(() => {
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  beforeEach(() => {
    fetchSpy = vi.spyOn(globalThis, 'fetch');
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    api.createBroadcast.mockReset();
    api.createBroadcast.mockResolvedValue(
      broadcastFixture({ id: 'bc_new', name: 'Spring' }),
    );
  });

  it('refuses to save a draft without a name', async () => {
    renderEditor();
    fireEvent.click(await screen.findByTestId('broadcast-editor-save-draft'));
    expect(api.createBroadcast).not.toHaveBeenCalled();
    // A failed submit shows every error (broadcast-editor.md › Error display);
    // the name's is the one that blocks the draft.
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.map((alert) => alert.textContent)).toContain(
      'Give the broadcast a name.',
    );
  });

  it.each([
    ['Send now', 'broadcast-editor-submit'],
    ['Save draft', 'broadcast-editor-save-draft'],
  ])('toasts the first error when %s fails without a name', async (_label, testId) => {
    toast.error.mockClear();
    renderEditor();
    fireEvent.click(await screen.findByTestId(testId));
    expect(toast.error).toHaveBeenCalledWith('Give the broadcast a name.');
    expect(api.createBroadcast).not.toHaveBeenCalled();
  });

  it('saves a named draft and closes', async () => {
    const onClose = renderEditor();
    fireEvent.change(await screen.findByTestId('broadcast-editor-name'), {
      target: { value: 'Spring' },
    });
    await act(async () => {
      fireEvent.click(screen.getByTestId('broadcast-editor-save-draft'));
    });
    expect(api.createBroadcast).toHaveBeenCalledWith(
      'cha_1',
      expect.objectContaining({ name: 'Spring' }),
      expect.any(String),
    );
    await vi.waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it('shows the tag chips when Pick tags is chosen', async () => {
    renderEditor();
    fireEvent.click(await screen.findByTestId('broadcast-editor-audience-tags'));
    expect(await screen.findByTestId('broadcast-editor-tag-vip')).toBeInTheDocument();
  });

  describe('a message too long for the server (Round 2 #1)', () => {
    // 419 Gujarati letters: under 1,000 characters, 1,257 UTF-8 bytes.
    const longGujarati = 'ક'.repeat(419);

    async function fillNamedDraft(text: string) {
      fireEvent.change(await screen.findByTestId('broadcast-editor-name'), {
        target: { value: 'Spring' },
      });
      fireEvent.change(screen.getByTestId('broadcast-editor-message-text-0'), {
        target: { value: text },
      });
    }

    it('says so under the card and keeps the draft from saving', async () => {
      toast.error.mockClear();
      renderEditor();
      await fillNamedDraft(longGujarati);
      expect(screen.getByTestId('broadcast-editor-message-error-0')).toHaveTextContent(
        'Too long — shorten it to save.',
      );
      expect(screen.getByTestId('broadcast-editor-message-text-0')).toHaveAttribute(
        'aria-invalid',
        'true',
      );
      fireEvent.click(screen.getByTestId('broadcast-editor-save-draft'));
      expect(api.createBroadcast).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith(
        'A message is too long. Shorten it to save.',
      );
    });

    it("shows the server's refusal under the card it names, until the card changes", async () => {
      api.createBroadcast.mockRejectedValueOnce(
        new HttpError('Bad Request', 400, '/broadcasts', 'POST', {
          error: {
            errors: [
              {
                field: 'body.messages.0.text',
                message: 'Write a text of the allowed length.',
              },
            ],
          },
        }),
      );
      renderEditor();
      await fillNamedDraft('Hello');
      await act(async () => {
        fireEvent.click(screen.getByTestId('broadcast-editor-save-draft'));
      });
      expect(
        await screen.findByTestId('broadcast-editor-message-error-0'),
      ).toHaveTextContent('Write a text of the allowed length.');
      fireEvent.change(screen.getByTestId('broadcast-editor-message-text-0'), {
        target: { value: 'Hello again' },
      });
      expect(screen.queryByTestId('broadcast-editor-message-error-0')).toBeNull();
    });
  });

  it('holds at most 3 messages', async () => {
    renderEditor();
    const add = await screen.findByTestId('broadcast-editor-add-message');
    fireEvent.click(add);
    fireEvent.click(add);
    fireEvent.click(add);
    expect(screen.getAllByTestId(/broadcast-editor-message-text-/)).toHaveLength(3);
  });

  describe('a stored audience (#66)', () => {
    // A deleted segment's two rules, kept on the copy.
    const rules = {
      op: 'and' as const,
      items: [
        { field: 'tags', match: 'all', values: ['vip', 'spring'] },
        { field: 'last_seen', from: '2026-11-01T00:00:00.000Z' },
      ],
    };

    function renderSaved(broadcast: Broadcast) {
      renderWithProviders(
        <BroadcastEditor
          testId="broadcast-edit"
          original={broadcast}
          initial={valuesOf(broadcast, 'UTC')}
          accountId="cha_1"
          handle="@sunny"
          onClose={vi.fn()}
        />,
      );
    }

    it('opens on the saved audience, counts it, and saves it untouched', async () => {
      api.countAudience.mockClear();
      api.updateBroadcast.mockReset();
      api.updateBroadcast.mockResolvedValue(broadcastFixture({ conditions: rules }));
      renderSaved(broadcastFixture({ name: 'Copy of Spring', conditions: rules }));
      const saved = await screen.findByTestId('broadcast-editor-audience-saved');
      expect(saved).toBeChecked();
      expect(screen.getByLabelText(/A saved audience/)).toBe(saved);
      await vi.waitFor(() =>
        expect(api.countAudience).toHaveBeenCalledWith(
          'cha_1',
          { conditions: rules },
          expect.any(String),
        ),
      );
      await act(async () => {
        fireEvent.click(screen.getByTestId('broadcast-editor-save-draft'));
      });
      expect(api.updateBroadcast).toHaveBeenCalledWith(
        'bc_1',
        expect.objectContaining({ segment_id: null, conditions: rules }),
        '2026-12-01T10:00:00.000Z',
      );
    });

    it('keeps offering the saved audience after switching away, and saves it again', async () => {
      api.listSegments.mockResolvedValueOnce([segmentFixture()]);
      api.updateBroadcast.mockReset();
      api.updateBroadcast.mockResolvedValue(broadcastFixture({ conditions: rules }));
      renderSaved(broadcastFixture({ name: 'Copy of Spring', conditions: rules }));
      fireEvent.click(await screen.findByTestId('broadcast-editor-audience-whole'));
      fireEvent.click(screen.getByTestId('broadcast-editor-audience-segment'));
      expect(await screen.findByTestId('broadcast-editor-segment-seg_1')).toBeVisible();
      const saved = screen.getByTestId('broadcast-editor-audience-saved');
      expect(saved).not.toBeChecked();
      fireEvent.click(saved);
      await act(async () => {
        fireEvent.click(screen.getByTestId('broadcast-editor-save-draft'));
      });
      expect(api.updateBroadcast).toHaveBeenCalledWith(
        'bc_1',
        expect.objectContaining({ segment_id: null, conditions: rules }),
        '2026-12-01T10:00:00.000Z',
      );
    });

    it('asks for a segment when the broadcast has none, and saves no audience', async () => {
      api.updateBroadcast.mockReset();
      api.updateBroadcast.mockResolvedValue(broadcastFixture());
      renderSaved(broadcastFixture({ segment_id: null, conditions: null }));
      expect(
        await screen.findByTestId('broadcast-editor-audience-segment'),
      ).toBeChecked();
      expect(screen.getByTestId('broadcast-editor-audience-count')).toHaveTextContent(
        'Pick a segment to see who.',
      );
      expect(screen.queryByTestId('broadcast-editor-audience-saved')).toBeNull();
      await act(async () => {
        fireEvent.click(screen.getByTestId('broadcast-editor-save-draft'));
      });
      expect(api.updateBroadcast).toHaveBeenCalledWith(
        'bc_1',
        expect.objectContaining({ segment_id: null, conditions: null }),
        '2026-12-01T10:00:00.000Z',
      );
    });
  });
});
