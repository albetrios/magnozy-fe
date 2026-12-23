import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { automationKeys } from '../../../../shared/automation-api.ts';
import type { AutomationDetail } from '../../edit.contracts.ts';
import { detailFromWire } from '../../edit.mapping.ts';
import {
  conflictKindOf,
  gotNoAnswer,
  holdsUnansweredSave,
  isStillInFlight,
  savedToastKey,
  showFieldErrors,
  useBuilderSave,
} from './useBuilderSave.ts';

const { api, notify, notifyError } = vi.hoisted(() => ({
  api: { getAutomation: vi.fn(), updateAutomation: vi.fn(), createAutomation: vi.fn() },
  notify: { success: vi.fn(), error: vi.fn(), warning: vi.fn() },
  notifyError: vi.fn(),
}));
vi.mock('../../edit.api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...api,
}));
vi.mock('@/shared/notify/index.ts', () => ({ notify }));
vi.mock('@/shared/errors/errorHandler.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notifyError,
}));

const ME = 'usr_nora';
const SOMEONE_ELSE = 'usr_omar';
const CONFLICT = 'Someone else changed this automation. Reload to see their changes';
const CONFLICT_OWN =
  'This automation changed since you opened it, in another tab or device of yours or by an automatic update. Reload to see the latest.';
const SAVED_DRAFT = 'Draft saved. Go live from the top when you are ready.';

/** One automation as the API sends it: `id`, the version and who saved it. */
function wireOf(id: string, updatedAt: string, updatedBy: string | null) {
  return {
    id,
    name: 'Price list',
    status: 'draft',
    trigger_type: 'dm_keyword',
    channel_account_id: 'cha_1',
    keyword_match: 'similar',
    keywords: ['price'],
    target_scope: 'any',
    target_instagram_media_id: null,
    target_instagram_story_id: null,
    target_starts_at: null,
    target_ends_at: null,
    active_starts_at: null,
    active_ends_at: null,
    starter_questions: [],
    ref_code: null,
    is_public_reply_enabled: false,
    public_reply_texts: [],
    is_public_reply_mention_enabled: false,
    is_reply_like_person_enabled: false,
    is_hide_comment_after_direct_message_enabled: false,
    updated_at: updatedAt,
    updated_by_user_id: updatedBy,
    steps: {},
  } satisfies Parameters<typeof detailFromWire>[0];
}

/** One automation as the builder holds it: `id`, the version it holds and who saved it. */
function automation(id: string, updatedAt: string, updatedBy: string | null) {
  return detailFromWire(wireOf(id, updatedAt, updatedBy));
}

/** What an update answers: the automation, and what magnozy-be warns about. */
const answer = (detail: AutomationDetail, warnings: string[] = []) => ({
  detail,
  warnings,
});

const noAnswer = () =>
  new HttpError('Network error', 0, '/app/automations/aut', 'PATCH', undefined);
const refused = (reason: string) =>
  new HttpError('Conflict', 409, '/app/automations/aut', 'PATCH', { error: { reason } });
/** magnozy-be's answer while a request with the same idempotency key still runs. */
const stillInFlight = () =>
  new HttpError('Conflict', 409, '/app/automations', 'POST', {
    error: {
      type: 'request_error',
      code: 'conflict_in_flight',
      detail: 'A request with this idempotency key is still in flight',
    },
  });
const LINK_NAME_RULE = 'Use 1 to 64 letters, digits, "_", "=" or "-".';
/** magnozy-be's `400` validation answer naming `fields` (wire names). */
const invalid = (...fields: string[]) =>
  new HttpError('Bad Request', 400, '/app/automations/aut', 'PATCH', {
    error: {
      type: 'validation_error',
      detail: 'Invalid values for fields in request',
      errors: fields.map((field) => ({ field, message: LINK_NAME_RULE })),
    },
  });

/** Renders the hook for `detail` with a fresh query cache. */
function renderSave(detail: AutomationDetail) {
  const queryClient = new QueryClient();
  const onSaved = vi.fn();
  const view = renderHook(
    (props: { detail: AutomationDetail }) =>
      useBuilderSave({
        detail: props.detail,
        channelAccountId: 'cha_1',
        onSaved,
        setFieldError: vi.fn(),
        focusField: vi.fn(),
        focusFieldAfterConfirm: vi.fn(),
      }),
    {
      initialProps: { detail },
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    },
  );
  const save = () => act(() => view.result.current.save(detail.values));
  return { ...view, queryClient, onSaved, save };
}

/** The `expected_updated_at` each update was sent with. */
const sentVersions = () =>
  api.updateAutomation.mock.calls.map((call: unknown[]) => call[2]);

describe('useBuilderSave helpers', () => {
  it('words the save toast by status', () => {
    expect(savedToastKey('draft')).toBe('toast.savedDraft');
    expect(savedToastKey('live')).toBe('toast.savedLive');
    expect(savedToastKey('paused')).toBe('toast.savedPaused');
  });

  it('tells a write with no answer (status 0) from one the server answered', () => {
    expect(gotNoAnswer(noAnswer())).toBe(true);
    expect(gotNoAnswer(new HttpError('Server error', 500, '/x', 'PATCH'))).toBe(false);
    expect(gotNoAnswer(refused('record_changed'))).toBe(false);
    expect(gotNoAnswer(new TypeError('Failed to fetch'))).toBe(false);
  });

  it('tells a request the server still runs under its key from other conflicts', () => {
    expect(isStillInFlight(stillInFlight())).toBe(true);
    expect(isStillInFlight(refused('record_changed'))).toBe(false);
    expect(isStillInFlight(noAnswer())).toBe(false);
    expect(isStillInFlight(new Error('x'))).toBe(false);
  });

  it('takes a fresh version for an unanswered save only when it holds what the save sent', () => {
    const sent = automation('aut_x', 'v1', ME);
    expect(
      holdsUnansweredSave({ sent: sent.values, fresh: automation('aut_x', 'v2', ME) }),
    ).toBe(true);
    const changed = detailFromWire({
      ...wireOf('aut_x', 'v2', ME),
      name: 'Price list (phone)',
    });
    expect(holdsUnansweredSave({ sent: sent.values, fresh: changed })).toBe(false);
  });

  it("names whose save the newer version is — this tab's lost one only with both facts", () => {
    const kind = (updatedByUserId: string | null, hadUnansweredSave: boolean) =>
      conflictKindOf({ updatedByUserId, signedInUserId: ME, hadUnansweredSave });
    expect(kind(ME, true)).toBe('ownLostSave');
    expect(kind(ME, false)).toBe('ownElsewhere');
    expect(kind(SOMEONE_ELSE, true)).toBe('someoneElse');
    expect(kind(null, true)).toBe('someoneElse');
    expect(
      conflictKindOf({
        updatedByUserId: ME,
        signedInUserId: null,
        hadUnansweredSave: true,
      }),
    ).toBe('someoneElse');
  });
});

it('reads the health problems again after a save: an edited text may have ended one (#25)', async () => {
  vi.resetAllMocks();
  const held = detailFromWire(wireOf('aut_health', 'v1', ME));
  api.updateAutomation.mockResolvedValueOnce(answer(held));
  const { queryClient, save } = renderSave(held);
  const key = automationKeys.problems('cha_1', null);
  queryClient.setQueryData(key, []);
  await save();
  expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true);
});

describe('useBuilderSave on a "Next post" target (#17)', () => {
  it('sends the post it already found, not one picked and left since', async () => {
    vi.resetAllMocks();
    const held = detailFromWire({
      ...wireOf('aut_next', 'v1', ME),
      trigger_type: 'comment',
      target_scope: 'next',
      target_instagram_media_id: '17890001',
    });
    api.updateAutomation.mockResolvedValueOnce(answer(held));
    const { result } = renderSave(held);
    await act(() => result.current.save({ ...held.values, targetMediaId: '17890009' }));
    expect(api.updateAutomation.mock.lastCall?.[1]).toMatchObject({
      target_scope: 'next',
      target_instagram_media_id: '17890001',
    });
  });
});

describe('the warnings of a save (AU-T1)', () => {
  const detail = '"offer" is also used by "Sale C". "Price list" answers it.';
  const live = detailFromWire({ ...wireOf('aut_live', 'v1', ME), status: 'live' });

  it('shows them after "Changes saved"', async () => {
    vi.resetAllMocks();
    api.updateAutomation.mockResolvedValueOnce(answer(live, [detail]));
    const { result } = renderSave(live);
    await act(() => result.current.save(live.values));
    expect(notify.success).toHaveBeenCalledWith('Changes saved');
    expect(notify.warning).toHaveBeenCalledExactlyOnceWith(detail, expect.anything());
  });

  it('leaves them to the go-live after a quiet save', async () => {
    vi.resetAllMocks();
    api.updateAutomation.mockResolvedValueOnce(answer(live, [detail]));
    const { result } = renderSave(live);
    await act(() => result.current.save(live.values, { quiet: true }));
    expect(notify.warning).not.toHaveBeenCalled();
  });
});

describe('useBuilderSave on a 409 record_changed (#15)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAuthStore.setState({
      user: { id: ME, email: 'nora@example.com', role: 'user' },
      isAuthenticated: true,
    });
  });

  it("saves again once when it was this tab's own save that lost its answer", async () => {
    const held = automation('aut_lost', 'v1', ME);
    const fresh = automation('aut_lost', 'v2', ME);
    const saved = automation('aut_lost', 'v3', ME);
    api.updateAutomation
      .mockRejectedValueOnce(noAnswer())
      .mockRejectedValueOnce(refused('record_changed'))
      .mockResolvedValueOnce(answer(saved));
    api.getAutomation.mockResolvedValueOnce(fresh);
    const { result, save, queryClient, onSaved } = renderSave(held);

    await save(); // the answer is lost on the way back
    expect(notifyError).toHaveBeenCalledTimes(1);
    let outcome: AutomationDetail | null = null;
    await act(async () => {
      outcome = await result.current.save(held.values);
    });

    expect(outcome).toBe(saved);
    expect(sentVersions()).toEqual(['v1', 'v1', 'v2']);
    expect(api.getAutomation).toHaveBeenCalledWith('aut_lost');
    expect(notify.success).toHaveBeenCalledWith(SAVED_DRAFT);
    expect(notify.error).not.toHaveBeenCalled();
    expect(notifyError).toHaveBeenCalledTimes(1);
    expect(onSaved).toHaveBeenCalledWith(saved, false, false);
    expect(queryClient.getQueryData(automationKeys.one('aut_lost'))).toStrictEqual(saved);
  });

  it('overwrites nothing when the unanswered save never landed and the same person saved elsewhere', async () => {
    const held = automation('aut_offline', 'v1', ME);
    const elsewhere = detailFromWire({
      ...wireOf('aut_offline', 'v2', ME),
      name: 'Price list (phone)',
    });
    api.updateAutomation
      .mockRejectedValueOnce(noAnswer()) // sent offline: it never reached the server
      .mockRejectedValueOnce(refused('record_changed'));
    api.getAutomation.mockResolvedValueOnce(elsewhere);
    const { save } = renderSave(held);

    await save();
    await save();

    expect(notify.error).toHaveBeenCalledWith(CONFLICT_OWN);
    expect(sentVersions()).toEqual(['v1', 'v1']);
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('says so, and overwrites nothing, when the same person saved it elsewhere', async () => {
    const held = automation('aut_elsewhere', 'v1', ME);
    api.updateAutomation.mockRejectedValueOnce(refused('record_changed'));
    api.getAutomation.mockResolvedValueOnce(automation('aut_elsewhere', 'v2', ME));
    const { save, queryClient } = renderSave(held);

    await save();

    expect(notify.error).toHaveBeenCalledWith(CONFLICT_OWN);
    expect(sentVersions()).toEqual(['v1']);
    expect(notify.success).not.toHaveBeenCalled();
    expect(queryClient.getQueryData(automationKeys.one('aut_elsewhere'))).toBeUndefined();
  });

  it('keeps "Someone else changed this automation" when another person saved it', async () => {
    const held = automation('aut_other', 'v1', ME);
    api.updateAutomation
      .mockRejectedValueOnce(noAnswer())
      .mockRejectedValueOnce(refused('record_changed'));
    api.getAutomation.mockResolvedValueOnce(automation('aut_other', 'v2', SOMEONE_ELSE));
    const { save } = renderSave(held);

    await save();
    await save();

    expect(notify.error).toHaveBeenCalledWith(CONFLICT);
    expect(sentVersions()).toEqual(['v1', 'v1']);
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('re-saves at most once: a re-save refused again is reported, never retried', async () => {
    const held = automation('aut_once', 'v1', ME);
    api.updateAutomation
      .mockRejectedValueOnce(noAnswer())
      .mockRejectedValueOnce(refused('record_changed'))
      .mockRejectedValueOnce(refused('record_changed'));
    api.getAutomation.mockResolvedValue(automation('aut_once', 'v2', ME));
    const { save } = renderSave(held);

    await save();
    await save();

    expect(sentVersions()).toEqual(['v1', 'v1', 'v2']);
    expect(api.getAutomation).toHaveBeenCalledTimes(1);
    expect(notify.error).toHaveBeenCalledTimes(1);
    expect(notify.error).toHaveBeenCalledWith(CONFLICT);
    expect(notify.success).not.toHaveBeenCalled();
  });

  it('counts an unanswered save only against the version this tab still holds', async () => {
    const first = automation('aut_moved', 'v1', ME);
    const second = automation('aut_moved', 'v2', ME);
    api.updateAutomation
      .mockRejectedValueOnce(noAnswer())
      .mockRejectedValueOnce(refused('record_changed'));
    api.getAutomation.mockResolvedValueOnce(automation('aut_moved', 'v3', ME));
    const { result, rerender } = renderSave(first);

    await act(() => result.current.save(first.values)); // no answer, sent from v1
    rerender({ detail: second }); // the tab now holds v2
    await act(() => result.current.save(second.values));

    expect(sentVersions()).toEqual(['v1', 'v2']);
    expect(notify.error).toHaveBeenCalledWith(CONFLICT_OWN);
  });

  it('keeps the conflict toast when the automation cannot be read again', async () => {
    const held = automation('aut_unread', 'v1', ME);
    api.updateAutomation
      .mockRejectedValueOnce(noAnswer())
      .mockRejectedValueOnce(refused('record_changed'));
    api.getAutomation.mockRejectedValueOnce(noAnswer());
    const { save } = renderSave(held);

    await save();
    await save();

    expect(notify.error).toHaveBeenCalledWith(CONFLICT);
    expect(sentVersions()).toEqual(['v1', 'v1']);
  });

  it('sends a 409 with another reason to the standard error toast', async () => {
    const held = automation('aut_reason', 'v1', ME);
    const error = refused('name_taken');
    api.updateAutomation.mockRejectedValueOnce(error);
    const { save } = renderSave(held);

    await save();

    expect(notifyError).toHaveBeenCalledWith(error);
    expect(api.getAutomation).not.toHaveBeenCalled();
    expect(notify.error).not.toHaveBeenCalled();
  });
});

/** Renders the hook on `detail` (`null`: a fresh draft the page has not opened yet). */
function renderBuilderSave(detail: AutomationDetail | null) {
  const onSaved = vi.fn();
  const setFieldError = vi.fn();
  const focusField = vi.fn();
  const focusFieldAfterConfirm = vi.fn();
  const queryClient = new QueryClient();
  const view = renderHook(
    () =>
      useBuilderSave({
        detail,
        channelAccountId: 'cha_1',
        onSaved,
        setFieldError,
        focusField,
        focusFieldAfterConfirm,
      }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    },
  );
  return { ...view, onSaved, setFieldError, focusField, focusFieldAfterConfirm };
}

describe('useBuilderSave on a fresh draft (#38)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('creates it once; every later Save updates that draft, never a second create', async () => {
    const created = automation('aut_new', 'v1', ME);
    const updated = automation('aut_new', 'v2', ME);
    api.createAutomation.mockResolvedValueOnce(created);
    api.updateAutomation
      .mockResolvedValueOnce(answer(updated))
      .mockResolvedValueOnce(answer(updated));
    const { result, onSaved } = renderBuilderSave(null);

    await act(() => result.current.save(created.values));
    await act(() => result.current.save({ ...created.values, name: 'Price list 2' }));
    await act(() => result.current.save({ ...created.values, name: 'Price list 3' }));

    expect(api.createAutomation).toHaveBeenCalledTimes(1);
    expect(api.updateAutomation.mock.calls.map((call: unknown[]) => call[0])).toEqual([
      'aut_new',
      'aut_new',
    ]);
    expect(sentVersions()).toEqual(['v1', 'v2']);
    // Each still comes from the fresh draft the page has not opened: each moves to its id.
    expect(onSaved.mock.calls.map((call: unknown[]) => call[1])).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('sends a create that got no answer again as it was, then updates it to the edits', async () => {
    const created = automation('aut_new', 'v1', ME);
    const updated = automation('aut_new', 'v2', ME);
    api.createAutomation.mockRejectedValueOnce(noAnswer()).mockResolvedValueOnce(created);
    api.updateAutomation.mockResolvedValueOnce(answer(updated));
    const { result, onSaved } = renderBuilderSave(null);

    await act(() => result.current.save(created.values));
    await act(() => result.current.save({ ...created.values, name: 'Price list 2' }));

    const [first, replay] = api.createAutomation.mock.calls;
    expect(replay?.[1]).toEqual(first?.[1]);
    expect(replay?.[2]).toBe(first?.[2]);
    expect(api.updateAutomation).toHaveBeenCalledTimes(1);
    expect(api.updateAutomation.mock.calls[0]?.[0]).toBe('aut_new');
    expect(api.updateAutomation.mock.calls[0]?.[1]).toMatchObject({
      name: 'Price list 2',
    });
    expect(sentVersions()).toEqual(['v1']);
    expect(onSaved).toHaveBeenCalledWith(updated, true, false);
  });

  it('keeps the lost create while the server still runs it, and sends that body again', async () => {
    const created = automation('aut_new', 'v1', ME);
    const updated = automation('aut_new', 'v2', ME);
    api.createAutomation
      .mockRejectedValueOnce(noAnswer())
      .mockRejectedValueOnce(stillInFlight())
      .mockResolvedValueOnce(created);
    api.updateAutomation.mockResolvedValueOnce(answer(updated));
    const { result } = renderBuilderSave(null);

    await act(() => result.current.save(created.values));
    await act(() => result.current.save({ ...created.values, name: 'Price list 2' }));
    await act(() => result.current.save({ ...created.values, name: 'Price list 3' }));

    const [first, inFlight, replay] = api.createAutomation.mock.calls;
    expect(inFlight?.[1]).toEqual(first?.[1]);
    expect(replay?.[1]).toEqual(first?.[1]);
    expect(replay?.[2]).toBe(first?.[2]);
    expect(api.updateAutomation).toHaveBeenCalledTimes(1);
    expect(api.updateAutomation.mock.calls[0]?.[1]).toMatchObject({
      name: 'Price list 3',
    });
  });

  it('creates from the edits once the server answered the create, even with an error', async () => {
    const created = automation('aut_new', 'v1', ME);
    api.createAutomation
      .mockRejectedValueOnce(invalid('body.ref_code'))
      .mockResolvedValueOnce(created);
    const { result } = renderBuilderSave(null);

    await act(() => result.current.save(created.values));
    await act(() => result.current.save({ ...created.values, name: 'Price list 2' }));

    expect(api.createAutomation.mock.calls[1]?.[1]).toMatchObject({
      name: 'Price list 2',
    });
    expect(api.updateAutomation).not.toHaveBeenCalled();
  });
});

describe('useBuilderSave on a refused field (#42)', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  const linkValues = () => ({
    ...automation('aut_link', 'v1', ME).values,
    triggerType: 'ref_link' as const,
    refCode: 'summer sale',
  });

  it("puts the server's message under the link-name field", () => {
    const setError = vi.fn();
    expect(
      showFieldErrors({
        error: invalid('body.ref_code'),
        values: linkValues(),
        setError,
      }),
    ).toBe('refCode');
    expect(setError).toHaveBeenCalledWith('refCode', {
      type: 'server',
      message: LINK_NAME_RULE,
    });
  });

  it("puts a link name another automation holds under the field, with the server's message", () => {
    const setError = vi.fn();
    const taken = new HttpError('Conflict', 409, '/app/automations/aut', 'PATCH', {
      error: {
        reason: 'automation_ref_code_exists',
        detail: 'The link name "summer-sale" is used by "Spring promo".',
      },
    });
    expect(showFieldErrors({ error: taken, values: linkValues(), setError })).toBe(
      'refCode',
    );
    expect(setError).toHaveBeenCalledWith('refCode', {
      type: 'server',
      message: 'The link name "summer-sale" is used by "Spring promo".',
    });
  });

  it('shows nothing under a field the builder does not show, so the error is toasted', () => {
    const setError = vi.fn();
    const keywordDm = { ...linkValues(), triggerType: 'dm_keyword' as const };
    const taken = new HttpError('Conflict', 409, '/app/automations/aut', 'PATCH', {
      error: { reason: 'automation_ref_code_exists', detail: 'Taken.' },
    });
    expect(
      showFieldErrors({ error: invalid('body.ref_code'), values: keywordDm, setError }),
    ).toBeNull();
    expect(showFieldErrors({ error: taken, values: keywordDm, setError })).toBeNull();
    expect(
      showFieldErrors({
        error: invalid('body.keywords'),
        values: linkValues(),
        setError,
      }),
    ).toBeNull();
    expect(
      showFieldErrors({ error: refused('name_taken'), values: linkValues(), setError }),
    ).toBeNull();
    expect(setError).not.toHaveBeenCalled();
  });

  it('a refused Save shows the field error and focuses it instead of the general toast', async () => {
    const unshown = invalid('body.keywords');
    api.updateAutomation
      .mockRejectedValueOnce(invalid('body.ref_code'))
      .mockRejectedValueOnce(invalid('body.ref_code'))
      .mockRejectedValueOnce(unshown);
    const { result, setFieldError, focusField, focusFieldAfterConfirm } =
      renderBuilderSave(automation('aut_link', 'v1', ME));

    await act(() => result.current.save(linkValues()));
    expect(setFieldError).toHaveBeenCalledWith('refCode', {
      type: 'server',
      message: LINK_NAME_RULE,
    });
    expect(focusField).toHaveBeenLastCalledWith('refCode');
    expect(notifyError).not.toHaveBeenCalled();

    // Go-live's quiet save: the focus waits for its confirm to close.
    await act(() => result.current.save(linkValues(), { quiet: true }));
    expect(focusFieldAfterConfirm).toHaveBeenLastCalledWith('refCode');
    expect(focusField).toHaveBeenCalledTimes(1);

    await act(() => result.current.save(linkValues()));
    expect(notifyError).toHaveBeenCalledWith(unshown);
    expect(focusField).toHaveBeenCalledTimes(1);
    expect(focusFieldAfterConfirm).toHaveBeenCalledTimes(1);
  });
});
