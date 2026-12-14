import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { blankValues } from '../../broadcast-editor-model.ts';
import { broadcastFixture } from '../../broadcasts.fixtures.ts';
import { useSaveBroadcast } from './useBroadcastEditor.ts';

const api = vi.hoisted(() => ({
  createBroadcast: vi.fn(),
  updateBroadcast: vi.fn(),
  sendBroadcast: vi.fn(),
  cancelBroadcast: vi.fn(),
  uploadMessagePicture: vi.fn(),
}));
vi.mock('../../broadcasts-api.ts', () => api);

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
    expect(api.updateBroadcast).toHaveBeenCalledWith('bc_new', expect.any(Object));
    expect(api.sendBroadcast).toHaveBeenLastCalledWith(
      'bc_new',
      { mode: 'now' },
      expect.any(String),
    );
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
});
