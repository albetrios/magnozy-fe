import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { createElement, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { connectHref } from '@/shared/channel-connect/connect-return.ts';
import {
  metaReturnOf,
  validateConnectFlowSearch,
} from '@/shared/channel-connect/connect-stage.ts';

import { useConnectFlow } from './useConnectFlow.ts';

const { finishConnectMock, navigateMock } = vi.hoisted(() => ({
  finishConnectMock: vi.fn(),
  navigateMock: vi.fn(),
}));
vi.mock('@tanstack/react-router', () => ({ useNavigate: () => navigateMock }));
vi.mock('@/shared/channel-connect/connect-api.ts', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  finishConnect: finishConnectMock,
}));

describe('metaReturnOf', () => {
  it('reads the code, the cancel, or nothing', () => {
    expect(metaReturnOf({ code: 'c', state: 's' })).toEqual({ code: 'c', state: 's' });
    expect(metaReturnOf({ state: 's', error: 'access_denied' })).toEqual({
      state: 's',
      error: 'access_denied',
    });
    expect(metaReturnOf({ code: 'c' })).toBeNull();
  });
});

describe('connectHref', () => {
  it('keeps where the sheet was opened over', () => {
    expect(connectHref('acme', 'choose', '/organization/acme/inbox')).toBe(
      '/organization/acme/connect?stage=choose&from=%2Forganization%2Facme%2Finbox',
    );
  });

  it('marks a reconnect, and the page reads the mark back', () => {
    expect(connectHref('acme', 'error', undefined, 'reconnect')).toBe(
      '/organization/acme/connect?stage=error&reconnect=true',
    );
    expect(validateConnectFlowSearch({ reconnect: true }).reconnect).toBe(true);
    expect(validateConnectFlowSearch({ reconnect: 'no' }).reconnect).toBeUndefined();
  });
});

describe('useConnectFlow — a finished reconnect (bug 8)', () => {
  it('reads everything again, then shows how many accounts work, adding none', async () => {
    finishConnectMock.mockResolvedValue({
      outcome: 'reconnected',
      connectionId: 'chc_1',
      accounts: [
        {
          providerAccountId: '1',
          username: 'a',
          pictureUrl: null,
          state: 'connected_here',
        },
        { providerAccountId: '2', username: 'b', pictureUrl: null, state: 'free' },
      ],
      reconnectedCount: 1,
    });
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, 'invalidateQueries');
    const { result } = renderHook(
      () =>
        useConnectFlow({
          search: { stage: 'grant', code: 'c', state: 's', reconnect: true },
          stageHref: (stage) => connectHref('acme', stage, undefined),
          returnTo: () => {
            throw new Error('not leaving');
          },
        }),
      {
        wrapper: ({ children }: { children: ReactNode }) =>
          createElement(QueryClientProvider, { client }, children),
      },
    );
    await waitFor(() => expect(result.current.reconnected).toBe(1));
    expect(invalidate).toHaveBeenCalledExactlyOnceWith();
    expect(navigateMock).toHaveBeenCalledWith({
      href: '/organization/acme/connect?stage=done',
      replace: true,
    });
  });
});
