import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { AutomationRow } from '../../shared/automation-contracts.ts';
import { allowWrite, needsKeywordCheck, useRowActions } from './useRowActions.ts';

const keywords = vi.hoisted(() => vi.fn());
const goLiveCall = vi.hoisted(() => vi.fn());
vi.mock('../../shared/automation-api.ts', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getAutomationKeywords: keywords,
  goLiveAutomation: goLiveCall,
}));

const row: AutomationRow = {
  id: 'aut_1',
  name: 'Send the guide',
  status: 'live',
  triggerType: 'comment',
  answersAnything: false,
  health: 'healthy',
  stoppedReason: null,
  hasWindow: false,
  runsStarted: 0,
  tappedPercent: null,
  followersCount: 0,
  messagesCount: 0,
  keywords: [],
  firstMessage: null,
  firstButtonTitle: null,
  messageCount: 0,
  lastTriggeredAt: null,
  updatedAt: '2026-12-12T00:00:00Z',
  createdAt: '2026-12-12T00:00:00Z',
};

function createQueryWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  };
}

describe('allowWrite', () => {
  it('calls the denied toast for a viewer', () => {
    const denied = vi.fn();
    expect(allowWrite(false, denied)).toBe(false);
    expect(denied).toHaveBeenCalled();
    expect(allowWrite(true, denied)).toBe(true);
  });
});

describe('needsKeywordCheck', () => {
  it('checks keyword drafts only', () => {
    expect(needsKeywordCheck({ ...row, status: 'draft' })).toBe(true);
    expect(needsKeywordCheck({ ...row, status: 'draft', answersAnything: true })).toBe(
      false,
    );
    expect(
      needsKeywordCheck({ ...row, status: 'draft', triggerType: 'story_mention' }),
    ).toBe(false);
    expect(needsKeywordCheck(row)).toBe(false);
  });
});

describe('useRowActions', () => {
  it('asks to pause a live row with follow-ups kept', async () => {
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    await act(() => result.current.askToggle(row));
    expect(result.current.pending?.kind).toBe('pause');
    expect(result.current.keepFollowUps).toBe(true);
  });

  it("says a keyword-less draft can't go live yet", async () => {
    keywords.mockResolvedValueOnce([]);
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    await act(() => result.current.askToggle({ ...row, status: 'draft', health: null }));
    expect(result.current.pending?.kind).toBe('notReady');
  });

  it("opens can't go live yet after magnozy-be refuses, once the confirm has closed", async () => {
    const { HttpError } = await import('@/shared/errors/HttpError.ts');
    goLiveCall.mockRejectedValueOnce(
      new HttpError('not ready', 409, '/app/automations/aut_1/go-live', 'POST', {
        error: {
          reason: 'automation_not_ready',
          errors: [{ field: 'keywords', message: 'Add at least one trigger word.' }],
        },
      }),
    );
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: true,
          canWrite: true,
          canDelete: true,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    const draft = {
      ...row,
      status: 'draft' as const,
      answersAnything: true,
      health: null,
    };
    await act(() => result.current.askToggle(draft));
    expect(result.current.pending?.kind).toBe('goLive');
    await act(() => result.current.confirm());
    act(() => result.current.close());
    expect(result.current.pending?.kind).toBe('notReady');
    act(() => result.current.close());
    expect(result.current.pending).toBeNull();
  });

  it('keeps a viewer out of the confirm', () => {
    const { result } = renderHook(
      () =>
        useRowActions({
          canCreate: false,
          canWrite: false,
          canDelete: false,
          isFirstLive: false,
          openRow: vi.fn(),
        }),
      { wrapper: createQueryWrapper() },
    );
    act(() => result.current.askDelete(row));
    expect(result.current.pending).toBeNull();
  });
});
