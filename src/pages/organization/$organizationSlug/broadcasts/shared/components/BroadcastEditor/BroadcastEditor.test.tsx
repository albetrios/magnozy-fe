import { act, fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type * as NotifyModule from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';
import { renderWithProviders } from '@/tests/utils/renderWithProviders.tsx';

import { blankValues } from '../../broadcast-editor-model.ts';
import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { BroadcastEditor } from './BroadcastEditor.tsx';

const api = vi.hoisted(() => ({
  listSegments: vi.fn(async () => []),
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
  beforeEach(() => {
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

  it('holds at most 3 messages', async () => {
    renderEditor();
    const add = await screen.findByTestId('broadcast-editor-add-message');
    fireEvent.click(add);
    fireEvent.click(add);
    fireEvent.click(add);
    expect(screen.getAllByTestId(/broadcast-editor-message-text-/)).toHaveLength(3);
  });
});
