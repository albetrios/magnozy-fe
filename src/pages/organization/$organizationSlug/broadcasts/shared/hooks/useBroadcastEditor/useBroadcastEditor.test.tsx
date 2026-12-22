import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import i18n from '@/lib/i18n/i18n.ts';
import { HttpError } from '@/shared/errors/HttpError.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { blankValues } from '../../broadcast-editor-model.ts';
import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';
import { useSaveBroadcast } from './useBroadcastEditor.ts';

const api = vi.hoisted(() => ({
  createBroadcast: vi.fn(),
  updateBroadcast: vi.fn(),
  sendBroadcast: vi.fn(),
  cancelBroadcast: vi.fn(),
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
    api.sendBroadcast.mockResolvedValue(
      broadcastFixture({ id: 'bc_new', status: 'sending' }),
    );
  });

  it('creates once, then updates on a retry', async () => {
    api.sendBroadcast.mockRejectedValueOnce(new Error('down'));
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

  it('takes a scheduled broadcast off the schedule before saving it as a draft', async () => {
    const scheduled = broadcastFixture({ id: 'bc_old', status: 'scheduled' });
    const { result } = renderHook(() => useSaveBroadcast('cha_1', scheduled), {
      wrapper,
    });
    await act(async () => {
      await result.current.mutateAsync({ values, intent: 'draft' });
    });
    expect(api.cancelBroadcast).toHaveBeenCalledWith('bc_old', expect.any(String));
    expect(api.createBroadcast).toHaveBeenCalled();
    expect(api.sendBroadcast).not.toHaveBeenCalled();
  });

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
    expect(api.createBroadcast).not.toHaveBeenCalled();
  });
});
