import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { blankValues } from '../../broadcast-editor-model.ts';
import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';
import { type EditorSave, useSaveBroadcast } from './useBroadcastEditor.ts';

const api = vi.hoisted(() => ({
  createBroadcast: vi.fn(),
  updateBroadcast: vi.fn(),
  sendBroadcast: vi.fn(),
  cancelBroadcast: vi.fn(),
  deleteBroadcast: vi.fn(),
  getBroadcast: vi.fn(),
  uploadMessagePicture: vi.fn(),
}));
vi.mock('../../broadcasts-api.ts', () => api);
const notifyMock = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock('@/shared/notify/index.ts', () => ({ notify: notifyMock }));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const values = {
  ...blankValues(),
  name: 'Spring',
  messages: [{ text: 'Hi', buttons: [], waitMinutes: 0, original: null }],
};

describe('useSaveBroadcast', () => {
  beforeEach(() => {
    useOrganizationStore.setState({ organizationId: 'org_1', organizationSlug: 'acme' });
    for (const fn of Object.values(api)) fn.mockReset();
    for (const fn of Object.values(notifyMock)) fn.mockReset();
    api.createBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_new' }));
    api.updateBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_new' }));
    api.deleteBroadcast.mockResolvedValue(undefined);
    api.sendBroadcast.mockResolvedValue(
      broadcastFixture({ id: 'bc_new', status: 'sending' }),
    );
  });

  it('asks a send again as it was when its answer was lost, and saves nothing over it (#16)', async () => {
    api.sendBroadcast.mockRejectedValueOnce(
      new HttpError('Network', 0, '/app/broadcasts/bc_new/send', 'POST', {}),
    );
    const { result } = renderHook(() => useSaveBroadcast('cha_1', null), { wrapper });
    for (let press = 0; press < 2; press += 1) {
      await act(async () => {
        await result.current
          .mutateAsync({ values, intent: 'send' })
          .catch(() => undefined);
      });
    }
    expect(api.createBroadcast).toHaveBeenCalledTimes(1);
    expect(api.updateBroadcast).not.toHaveBeenCalled();
    expect(api.sendBroadcast).toHaveBeenCalledTimes(2);
    expect(api.sendBroadcast.mock.calls[1]).toEqual(api.sendBroadcast.mock.calls[0]);
  });

  it('creates once, then updates on a retry', async () => {
    api.sendBroadcast.mockRejectedValueOnce(
      new HttpError('HTTP 422', 422, '/app/broadcasts/bc_new/send', 'POST', {}),
    );
    const { result } = renderHook(() => useSaveBroadcast('cha_1', null), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ values, intent: 'send' }).catch(() => undefined);
    });
    await act(async () => {
      await result.current.mutateAsync({ values, intent: 'send' });
    });
    expect(api.createBroadcast).toHaveBeenCalledTimes(1);
    expect(api.updateBroadcast).toHaveBeenCalledWith(
      'bc_new',
      expect.any(Object),
      broadcastFixture().updated_at,
    );
    expect(api.sendBroadcast).toHaveBeenLastCalledWith(
      'bc_new',
      { mode: 'now' },
      expect.any(String),
    );
  });

  it('schedules in the time zone chosen in Appearance (bug 2)', async () => {
    useLocaleStore.setState({ timeZone: 'America/New_York' });
    const at = { timing: 'scheduled' as const, date: '2026-12-28', time: '18:00' };
    const { result } = renderHook(() => useSaveBroadcast('cha_1', null), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ values: { ...values, ...at }, intent: 'send' });
    });
    expect(api.sendBroadcast).toHaveBeenCalledWith(
      'bc_new',
      { mode: 'scheduled', scheduled_at: '2026-12-28T23:00:00.000Z' },
      expect.any(String),
    );
    useLocaleStore.setState({ timeZone: 'auto' });
  });

  describe('a scheduled broadcast', () => {
    const scheduled = broadcastFixture({ id: 'bc_old', status: 'scheduled' });
    const refusal = (status: number, reason: string) =>
      new HttpError(`HTTP ${status}`, status, '/app/broadcasts/bc_old', 'POST', {
        error: { reason, detail: 'server words' },
      });
    const started = broadcastFixture({
      id: 'bc_old',
      status: 'sending',
      numbers: { ...broadcastFixture().numbers, matched: 6, sent: 1 },
    });
    const editor = (original = scheduled) =>
      renderHook(({ current }) => useSaveBroadcast('cha_1', current), {
        wrapper,
        initialProps: { current: original },
      });
    const save = async (
      result: ReturnType<typeof editor>['result'],
      intent: 'draft' | 'send',
    ) => {
      await act(async () => {
        await result.current.mutateAsync({ values, intent }).catch(() => undefined);
      });
    };

    it('saves the copy before taking the old one off the schedule (bug 16)', async () => {
      const { result } = editor();
      await save(result, 'draft');
      expect(api.cancelBroadcast).toHaveBeenCalledWith('bc_old', expect.any(String), {
        onlyIfNotStarted: true,
      });
      expect(api.createBroadcast.mock.invocationCallOrder[0]).toBeLessThan(
        api.cancelBroadcast.mock.invocationCallOrder[0] ?? 0,
      );
      expect(api.sendBroadcast).not.toHaveBeenCalled();
    });

    it('stays scheduled when the copy is refused (bug 16)', async () => {
      api.createBroadcast.mockRejectedValue(refusal(400, 'validation_failed'));
      const { result } = editor();
      await save(result, 'send');
      await save(result, 'draft');
      expect(api.cancelBroadcast).not.toHaveBeenCalled();
      expect(api.sendBroadcast).not.toHaveBeenCalled();
    });

    it('is replaced by the send of its copy, in one request; a retry keeps the copy (bug 16)', async () => {
      api.sendBroadcast.mockRejectedValueOnce(new Error('down'));
      const { result } = editor();
      await save(result, 'send');
      await save(result, 'send');
      expect(api.createBroadcast).toHaveBeenCalledTimes(1);
      expect(api.sendBroadcast).toHaveBeenCalledTimes(2);
      expect(api.sendBroadcast).toHaveBeenLastCalledWith(
        'bc_new',
        { mode: 'now', replaces_broadcast_id: 'bc_old' },
        expect.any(String),
      );
      expect(api.cancelBroadcast).not.toHaveBeenCalled();
    });

    it.each(['draft', 'send'] as const)(
      'goes on when it started as %s was pressed; the change is a new draft and the owner is told (bug 17)',
      async (intent) => {
        const refused = refusal(409, 'broadcast_already_started');
        api.cancelBroadcast.mockRejectedValue(refused);
        api.sendBroadcast.mockRejectedValue(refused);
        api.getBroadcast.mockResolvedValue(started);
        const { result } = editor();
        await save(result, intent);
        expect(api.createBroadcast).toHaveBeenCalledTimes(1);
        expect(notifyMock.error).not.toHaveBeenCalled();
        expect(notifyMock.success).toHaveBeenCalledWith(
          'It already started: 1 of 6 people got it. Your change is saved as a new draft.',
        );
      },
    );

    it('is not asked to stop once the editor knows it started (bug 17)', async () => {
      const { result, rerender } = editor();
      rerender({ current: started });
      await save(result, 'draft');
      expect(api.createBroadcast).toHaveBeenCalledTimes(1);
      expect(api.cancelBroadcast).not.toHaveBeenCalled();
      expect(notifyMock.success).toHaveBeenCalledWith(
        'It already started: 1 of 6 people got it. Your change is saved as a new draft.',
      );
    });

    const cancelledToast =
      'This broadcast was cancelled or replaced meanwhile. Your change is saved as a draft.';
    const offAlready = [
      ['cancelled or replaced', refusal(409, 'transition_not_allowed')],
      ['deleted', refusal(404, 'broadcast_not_found')],
    ] as const;

    it.each(offAlready)(
      'keeps the change as a draft and says so when it was %s as Save draft was pressed',
      async (_how, refused) => {
        api.cancelBroadcast.mockRejectedValueOnce(refused);
        const { result } = editor();
        await save(result, 'draft');
        expect(notifyMock.error).not.toHaveBeenCalled();
        expect(notifyMock.success).toHaveBeenCalledWith(cancelledToast);
      },
    );

    it.each(offAlready)(
      'never sends the change on its own when it was %s as Send was pressed',
      async (_how, refused) => {
        api.sendBroadcast.mockRejectedValue(refused);
        api.getBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_new' }));
        const { result } = editor();
        await save(result, 'send');
        expect(notifyMock.error).not.toHaveBeenCalled();
        expect(notifyMock.success).toHaveBeenCalledWith(cancelledToast);
        await save(result, 'send');
        for (const [, body] of api.sendBroadcast.mock.calls) {
          expect(body).toEqual({ mode: 'now', replaces_broadcast_id: 'bc_old' });
        }
      },
    );

    it('keeps the change as a draft, unsent, once the editor knows it was cancelled', async () => {
      const { result, rerender } = editor();
      rerender({ current: broadcastFixture({ id: 'bc_old', status: 'cancelled' }) });
      await save(result, 'send');
      expect(api.createBroadcast).toHaveBeenCalledTimes(1);
      expect(api.sendBroadcast).not.toHaveBeenCalled();
      expect(notifyMock.success).toHaveBeenCalledWith(cancelledToast);
    });

    it('is told apart from our own copy having gone out', async () => {
      // The first answer was a server failure after the swap: the same request now meets a sent copy.
      api.sendBroadcast
        .mockRejectedValueOnce(refusal(500, 'internal'))
        .mockRejectedValueOnce(refusal(409, 'transition_not_allowed'));
      api.getBroadcast.mockResolvedValue(
        broadcastFixture({ id: 'bc_new', name: 'Spring', status: 'sending' }),
      );
      const { result } = editor();
      await save(result, 'send');
      await save(result, 'send');
      expect(notifyMock.success).toHaveBeenCalledTimes(1);
      expect(notifyMock.success).toHaveBeenCalledWith(
        i18n.t(BROADCASTS_KEYS.editor.toast.sending, {
          ns: BROADCASTS_NS,
          name: 'Spring',
        }),
      );
    });
  });

  describe('a send whose answer was lost (#16)', () => {
    const lost = () =>
      new HttpError('Network', 0, '/app/broadcasts/bc_new/send', 'POST', {});
    const stillRunning = () =>
      new HttpError('HTTP 409', 409, '/app/broadcasts/bc_new/send', 'POST', {
        error: { code: 'conflict_in_flight' },
      });
    const changed = { ...values, name: 'Spring again' };
    const press = async (
      result: { current: ReturnType<typeof useSaveBroadcast> },
      pressed: EditorSave,
    ) => {
      await act(async () => {
        await result.current.mutateAsync(pressed).catch(() => undefined);
      });
    };
    const editor = () =>
      renderHook(() => useSaveBroadcast('cha_1', null), { wrapper }).result;

    const wentOut = async (status: 'scheduled' | 'sending', second: EditorSave) => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      api.getBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_new', status }));
      const result = editor();
      await press(result, { values, intent: 'send' });
      api.createBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_edit' }));
      await press(result, second);
      // The one that went out is never saved over, and the typed words are always kept.
      expect(api.updateBroadcast).not.toHaveBeenCalled();
      expect(api.createBroadcast).toHaveBeenCalledTimes(2);
    };

    it('went out: changed words replace it in one step, so nobody gets both', async () => {
      await wentOut('scheduled', { values: changed, intent: 'send' });
      expect(api.sendBroadcast).toHaveBeenLastCalledWith(
        'bc_edit',
        expect.objectContaining({ replaces_broadcast_id: 'bc_new' }),
        expect.any(String),
      );
    });

    it('went out: Save draft takes it off the schedule while it has not started', async () => {
      await wentOut('scheduled', { values: changed, intent: 'draft' });
      expect(api.sendBroadcast).toHaveBeenCalledTimes(1);
      expect(api.cancelBroadcast).toHaveBeenCalledWith('bc_new', expect.any(String), {
        onlyIfNotStarted: true,
      });
    });

    it('went out and started: the change stays a draft and nothing is sent or stopped', async () => {
      await wentOut('sending', { values: changed, intent: 'send' });
      expect(api.sendBroadcast).toHaveBeenCalledTimes(1);
      expect(api.cancelBroadcast).not.toHaveBeenCalled();
    });

    it('says nobody knows yet, until a press settles it', async () => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      const result = editor();
      expect(result.current.isUnanswered).toBe(false);
      await press(result, { values, intent: 'send' });
      expect(result.current.isUnanswered).toBe(true);
      await press(result, { values, intent: 'send' });
      expect(result.current.isUnanswered).toBe(false);
    });

    it.each([
      [
        'deleted',
        () =>
          api.getBroadcast.mockRejectedValue(
            new HttpError('HTTP 404', 404, '/app/broadcasts/bc_new', 'GET', {}),
          ),
      ],
      [
        'cancelled',
        () =>
          api.getBroadcast.mockResolvedValue(
            broadcastFixture({ id: 'bc_new', status: 'cancelled' }),
          ),
      ],
    ])(
      'went out and was %s since: the change is kept as a draft, never sent',
      async (_how, answer) => {
        api.sendBroadcast.mockRejectedValueOnce(lost());
        answer();
        const result = editor();
        await press(result, { values, intent: 'send' });
        await press(result, { values: changed, intent: 'send' });
        expect(api.createBroadcast).toHaveBeenCalledTimes(2);
        expect(api.sendBroadcast).toHaveBeenCalledTimes(1);
      },
    );

    it.each(['send', 'draft'] as const)(
      'did not go out but may still run: %s saves a new draft and takes the old one away',
      async (intent) => {
        api.sendBroadcast.mockRejectedValueOnce(lost());
        api.getBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_new' }));
        const result = editor();
        await press(result, { values, intent: 'send' });
        api.createBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_edit' }));
        await press(result, { values: changed, intent });
        // Written into the old draft, that send could send what was only saved.
        expect(api.updateBroadcast).not.toHaveBeenCalled();
        expect(api.deleteBroadcast).toHaveBeenCalledWith('bc_new');
        const sentIds = api.sendBroadcast.mock.calls.map((call) => call[0] as string);
        expect(sentIds).toEqual(intent === 'send' ? ['bc_new', 'bc_edit'] : ['bc_new']);
      },
    );

    const active = new HttpError('HTTP 409', 409, '/app/broadcasts/bc_new', 'DELETE', {
      error: { reason: 'broadcast_active' },
    });

    it.each([
      ['scheduled', 2],
      ['sending', 1],
    ] as const)(
      'went out (%s) just before it was taken away: replaced in one step, or left to go on',
      async (status, sends) => {
        api.sendBroadcast.mockRejectedValueOnce(lost());
        api.getBroadcast
          .mockResolvedValueOnce(broadcastFixture({ id: 'bc_new' }))
          .mockResolvedValueOnce(broadcastFixture({ id: 'bc_new' }))
          .mockResolvedValue(broadcastFixture({ id: 'bc_new', status }));
        api.deleteBroadcast.mockRejectedValueOnce(active);
        const result = editor();
        await press(result, { values, intent: 'send' });
        api.createBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_edit' }));
        await press(result, { values: changed, intent: 'send' });
        expect(api.cancelBroadcast).not.toHaveBeenCalled();
        expect(api.sendBroadcast).toHaveBeenCalledTimes(sends);
        if (status === 'scheduled') {
          expect(api.sendBroadcast).toHaveBeenLastCalledWith(
            'bc_edit',
            expect.objectContaining({ replaces_broadcast_id: 'bc_new' }),
            expect.any(String),
          );
        }
      },
    );

    it('went out after a failed save: the next press replaces it, never takes it away', async () => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      api.getBroadcast.mockResolvedValueOnce(broadcastFixture({ id: 'bc_new' }));
      const result = editor();
      await press(result, { values, intent: 'send' });
      api.createBroadcast.mockRejectedValueOnce(new Error('down'));
      await press(result, { values: changed, intent: 'send' });
      api.getBroadcast.mockResolvedValue(
        broadcastFixture({ id: 'bc_new', status: 'scheduled' }),
      );
      api.createBroadcast.mockResolvedValue(broadcastFixture({ id: 'bc_edit' }));
      await press(result, { values: changed, intent: 'send' });
      expect(api.deleteBroadcast).not.toHaveBeenCalled();
      expect(api.cancelBroadcast).not.toHaveBeenCalled();
      expect(api.sendBroadcast).toHaveBeenLastCalledWith(
        'bc_edit',
        expect.objectContaining({ replaces_broadcast_id: 'bc_new' }),
        expect.any(String),
      );
    });

    it('did not go out and someone else saved it since: theirs stays', async () => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      api.getBroadcast.mockResolvedValue(
        broadcastFixture({ id: 'bc_new', updated_at: '2026-12-09T10:00:00.000Z' }),
      );
      const result = editor();
      await press(result, { values, intent: 'send' });
      await press(result, { values: changed, intent: 'send' });
      expect(api.deleteBroadcast).not.toHaveBeenCalled();
      expect(api.updateBroadcast).not.toHaveBeenCalled();
      expect(api.createBroadcast).toHaveBeenCalledTimes(2);
      expect(api.sendBroadcast).toHaveBeenCalledTimes(1);
      expect(notifyMock.success).toHaveBeenLastCalledWith(
        i18n.t(BROADCASTS_KEYS.editor.toast.saved, {
          ns: BROADCASTS_NS,
          name: 'Spring drop',
        }),
      );
    });

    it('went out: the editor stands on it, also when the next save fails', async () => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      api.getBroadcast.mockResolvedValue(
        broadcastFixture({ id: 'bc_new', status: 'sending' }),
      );
      const result = editor();
      await press(result, { values, intent: 'send' });
      api.createBroadcast.mockRejectedValueOnce(new Error('down'));
      await press(result, { values: changed, intent: 'send' });
      expect(result.current.landed?.id).toBe('bc_new');
    });

    it('was sent by someone else in another way: theirs is left alone', async () => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      api.getBroadcast.mockResolvedValue(
        broadcastFixture({
          id: 'bc_new',
          status: 'waiting_for_chats',
          mode: 'when_chat_opens',
        }),
      );
      const result = editor();
      await press(result, { values, intent: 'send' });
      await press(result, { values: changed, intent: 'draft' });
      expect(api.cancelBroadcast).not.toHaveBeenCalled();
      expect(api.createBroadcast).toHaveBeenCalledTimes(2);
    });

    it('asking again cannot loop once it was deleted: the next press keeps the change', async () => {
      const gone = new HttpError('HTTP 404', 404, '/app/broadcasts/bc_new', 'POST', {});
      api.sendBroadcast.mockRejectedValueOnce(lost()).mockRejectedValue(gone);
      api.getBroadcast.mockRejectedValue(gone);
      const result = editor();
      for (let count = 0; count < 3; count += 1) {
        await press(result, { values, intent: 'send' });
      }
      expect(api.sendBroadcast).toHaveBeenCalledTimes(2);
      expect(api.createBroadcast).toHaveBeenCalledTimes(2);
    });

    it('changes nothing while nobody can say whether it went out', async () => {
      api.sendBroadcast.mockRejectedValueOnce(lost());
      api.getBroadcast.mockRejectedValue(lost());
      const result = editor();
      await press(result, { values, intent: 'send' });
      await press(result, { values, intent: 'draft' });
      expect(api.updateBroadcast).not.toHaveBeenCalled();
      expect(notifyMock.success).not.toHaveBeenCalled();
    });

    it('is asked again as it was with a picked picture, whose every press has a new key', async () => {
      api.uploadMessagePicture.mockResolvedValue('upl_1');
      api.sendBroadcast.mockRejectedValueOnce(lost());
      const file = new File(['bytes'], 'hero.png', { type: 'image/png' });
      const image = { url: 'blob:hero', name: 'hero.png', file, uploadId: null };
      const withPicture = {
        ...values,
        messages: [{ text: 'Hi', buttons: [], waitMinutes: 0, original: null, image }],
      };
      const result = editor();
      await press(result, { values: withPicture, intent: 'send' });
      await press(result, { values: withPicture, intent: 'send' });
      expect(api.updateBroadcast).not.toHaveBeenCalled();
      expect(api.sendBroadcast).toHaveBeenCalledTimes(2);
      expect(api.sendBroadcast.mock.calls[1]).toEqual(api.sendBroadcast.mock.calls[0]);
    });

    it.each([
      ['on the first press', [stillRunning()]],
      ['when asked again', [lost(), stillRunning()]],
    ])('stays remembered while it still runs, %s', async (_when, answers) => {
      for (const answer of answers) api.sendBroadcast.mockRejectedValueOnce(answer);
      const result = editor();
      for (let count = 0; count <= answers.length; count += 1) {
        await press(result, { values, intent: 'send' });
      }
      expect(api.updateBroadcast).not.toHaveBeenCalled();
      expect(api.sendBroadcast).toHaveBeenCalledTimes(answers.length + 1);
      for (const call of api.sendBroadcast.mock.calls) {
        expect(call).toEqual(api.sendBroadcast.mock.calls[0]);
      }
    });
  });

  it.each(['send', 'draft'] as const)(
    'reads the broadcasts again when the %s request fails, so reopening shows the truth',
    async (intent) => {
      const failure = new HttpError('Network', 0, '/app/broadcasts', 'POST', {});
      api.sendBroadcast.mockRejectedValue(failure);
      api.cancelBroadcast.mockRejectedValue(failure);
      const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
      const oneKey = broadcastsQueryKeys.one('org_1', 'bc_old');
      const opened = broadcastFixture({ id: 'bc_old', status: 'scheduled' });
      client.setQueryData(oneKey, opened);
      const { result } = renderHook(() => useSaveBroadcast('cha_1', opened), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={client}>{children}</QueryClientProvider>
        ),
      });
      await act(async () => {
        await result.current.mutateAsync({ values, intent }).catch(() => undefined);
      });
      expect(client.getQueryState(oneKey)?.isInvalidated).toBe(true);
    },
  );

  it('uploads a picked picture once and saves it as an image message before the text', async () => {
    api.uploadMessagePicture.mockResolvedValue('upl_1');
    api.sendBroadcast.mockRejectedValueOnce(new Error('down'));
    const file = new File(['bytes'], 'hero.png', { type: 'image/png' });
    const withPicture = {
      ...values,
      messages: [
        {
          text: 'Hi',
          buttons: [],
          waitMinutes: 0,
          original: null,
          image: { url: 'blob:hero', name: 'hero.png', file, uploadId: null },
        },
      ],
    };
    const { result } = renderHook(() => useSaveBroadcast('cha_1', null), { wrapper });
    await act(async () => {
      await result.current
        .mutateAsync({ values: withPicture, intent: 'send' })
        .catch(() => undefined);
    });
    await act(async () => {
      await result.current.mutateAsync({ values: withPicture, intent: 'send' });
    });
    expect(api.uploadMessagePicture).toHaveBeenCalledTimes(1);
    expect(api.uploadMessagePicture).toHaveBeenCalledWith(file, 'org_1');
    expect(api.createBroadcast).toHaveBeenCalledWith(
      'cha_1',
      expect.objectContaining({
        messages: [
          { kind: 'image', wait_minutes: 0, upload_id: 'upl_1' },
          { kind: 'text', wait_minutes: 0, text: 'Hi' },
        ],
      }),
      expect.any(String),
    );
  });

  it('leaves the cached read alone when a save fails for another reason', async () => {
    const opened = broadcastFixture({ id: 'bc_1' });
    api.updateBroadcast.mockRejectedValueOnce(
      new HttpError('HTTP 500', 500, '/app/broadcasts/bc_1', 'PATCH', {}),
    );
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const oneKey = broadcastsQueryKeys.one('org_1', 'bc_1');
    client.setQueryData(oneKey, opened);
    const { result } = renderHook(() => useSaveBroadcast('cha_1', opened), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    await act(async () => {
      await result.current
        .mutateAsync({ values, intent: 'draft' })
        .catch(() => undefined);
    });
    expect(client.getQueryState(oneKey)?.isInvalidated).toBe(false);
  });

  it('updates a draft from the updated_at it opened with, then from each save’s', async () => {
    const opened = broadcastFixture({
      id: 'bc_1',
      updated_at: '2026-12-01T10:00:00.000Z',
    });
    api.updateBroadcast.mockResolvedValueOnce(
      broadcastFixture({ id: 'bc_1', updated_at: '2026-12-01T10:05:00.000Z' }),
    );
    const { result } = renderHook(() => useSaveBroadcast('cha_1', opened), { wrapper });
    await act(async () => {
      await result.current.mutateAsync({ values, intent: 'draft' });
    });
    await act(async () => {
      await result.current.mutateAsync({
        values: { ...values, name: 'Spring again' },
        intent: 'draft',
      });
    });
    expect(api.updateBroadcast).toHaveBeenNthCalledWith(
      1,
      'bc_1',
      expect.any(Object),
      '2026-12-01T10:00:00.000Z',
    );
    expect(api.updateBroadcast).toHaveBeenNthCalledWith(
      2,
      'bc_1',
      expect.any(Object),
      '2026-12-01T10:05:00.000Z',
    );
  });

  it('says a stale save was refused (409 record_changed), sends nothing and keeps the base', async () => {
    const opened = broadcastFixture({
      id: 'bc_1',
      updated_at: '2026-12-01T10:00:00.000Z',
    });
    api.updateBroadcast.mockRejectedValueOnce(
      new HttpError('HTTP 409', 409, '/app/broadcasts/bc_1', 'PATCH', {
        error: { reason: 'record_changed', detail: 'server words' },
      }),
    );
    // The editor opened on the cached read of this broadcast.
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const oneKey = broadcastsQueryKeys.one('org_1', 'bc_1');
    client.setQueryData(oneKey, opened);
    const { result } = renderHook(() => useSaveBroadcast('cha_1', opened), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    await act(async () => {
      await result.current.mutateAsync({ values, intent: 'send' }).catch(() => undefined);
    });
    expect(notifyMock.error).toHaveBeenCalledWith(
      i18n.t(ERRORS_KEYS.api.recordChanged, { ns: ERRORS_NS }),
    );
    expect(api.sendBroadcast).not.toHaveBeenCalled();
    // The next opening reads it again instead of building on the cached copy.
    expect(client.getQueryState(oneKey)?.isInvalidated).toBe(true);
    await act(async () => {
      await result.current.mutateAsync({ values, intent: 'draft' });
    });
    expect(api.updateBroadcast).toHaveBeenLastCalledWith(
      'bc_1',
      expect.any(Object),
      '2026-12-01T10:00:00.000Z',
    );
  });

  it('never sends its own copy of a draft someone else scheduled, also after a failed try', async () => {
    const { result, rerender } = renderHook(
      ({ original }) => useSaveBroadcast('cha_1', original),
      {
        wrapper,
        initialProps: { original: broadcastFixture({ id: 'bc_1', status: 'draft' }) },
      },
    );
    rerender({ original: broadcastFixture({ id: 'bc_1', status: 'scheduled' }) });
    api.createBroadcast.mockRejectedValueOnce(new Error('down'));
    for (let press = 0; press < 2; press += 1) {
      await act(async () => {
        await result.current
          .mutateAsync({ values, intent: 'send' })
          .catch(() => undefined);
      });
    }
    expect(api.createBroadcast).toHaveBeenCalledTimes(2);
    expect(api.sendBroadcast).not.toHaveBeenCalled();
    expect(api.updateBroadcast).not.toHaveBeenCalled();
  });

  it('keeps off the schedule a draft someone else scheduled after a 409 re-read', async () => {
    const opened = broadcastFixture({ id: 'bc_1', status: 'draft' });
    api.updateBroadcast.mockRejectedValueOnce(
      new HttpError('HTTP 409', 409, '/app/broadcasts/bc_1', 'PATCH', {
        error: { reason: 'record_changed', detail: 'server words' },
      }),
    );
    const { result, rerender } = renderHook(
      ({ original }) => useSaveBroadcast('cha_1', original),
      { wrapper, initialProps: { original: opened } },
    );
    await act(async () => {
      await result.current
        .mutateAsync({ values, intent: 'draft' })
        .catch(() => undefined);
    });
    // The page re-reads it: another editor scheduled it meanwhile.
    rerender({
      original: broadcastFixture({
        id: 'bc_1',
        status: 'scheduled',
        updated_at: '2026-12-02T10:00:00.000Z',
      }),
    });
    await act(async () => {
      await result.current
        .mutateAsync({ values, intent: 'draft' })
        .catch(() => undefined);
    });
    expect(api.cancelBroadcast).not.toHaveBeenCalled();
    // The typed words are kept as a new draft; theirs is neither changed nor sent twice.
    expect(api.updateBroadcast).toHaveBeenCalledTimes(1);
    expect(api.createBroadcast).toHaveBeenCalledTimes(1);
    expect(api.sendBroadcast).not.toHaveBeenCalled();
    expect(notifyMock.success).toHaveBeenLastCalledWith(
      i18n.t(BROADCASTS_KEYS.editor.toast.scheduledKept, { ns: BROADCASTS_NS }),
    );
  });
});
