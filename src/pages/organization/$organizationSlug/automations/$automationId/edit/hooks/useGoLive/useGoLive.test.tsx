import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { AutomationDetail } from '../../edit.contracts.ts';
import { useGoLive } from './useGoLive.ts';

const goLive = vi.hoisted(() => vi.fn(() => Promise.resolve({ kind: 'done' })));
vi.mock('../../../../shared/hooks/useAutomationStatusActions/index.ts', () => ({
  useAutomationStatusActions: () => ({ goLive, pause: vi.fn() }),
}));

function Wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
}

const base = {
  detail: null,
  name: 'Guide',
  needsSave: true,
  saveQuietly: vi.fn().mockResolvedValue(null),
  onCreated: vi.fn(),
  onDone: vi.fn(),
};

describe('useGoLive', () => {
  it('names the first problem and jumps to it instead of asking', () => {
    const jump = vi.fn();
    const { result } = renderHook(
      () => useGoLive({ ...base, jump, issues: [{ key: 'keywords', step: 'keywords' }] }),
      { wrapper: Wrapper },
    );
    act(() => result.current.request());
    expect(jump).toHaveBeenCalledWith('keywords');
    expect(result.current.asking).toBe(false);
  });

  it('asks to confirm when ready, and stays when the save fails', async () => {
    const { result } = renderHook(
      () => useGoLive({ ...base, jump: vi.fn(), issues: [] }),
      {
        wrapper: Wrapper,
      },
    );
    act(() => result.current.request());
    expect(result.current.asking).toBe(true);
    await act(() => result.current.confirm());
    expect(result.current.celebrating).toBe(false);
  });

  describe('a paused automation Instagram’s refusals stopped (#25)', () => {
    const refused = {
      id: 'aut_1',
      status: 'paused',
      stoppedReason: 'bad_text',
      values: { triggerType: 'comment' },
    } as unknown as AutomationDetail;

    it('is taken to its messages instead of asking to resume', () => {
      const jump = vi.fn();
      const { result } = renderHook(
        () => useGoLive({ ...base, detail: refused, needsSave: false, jump, issues: [] }),
        { wrapper: Wrapper },
      );
      act(() => result.current.request());
      expect(jump).toHaveBeenCalledWith('messages');
      expect(result.current.asking).toBe(false);
    });

    it.each([
      ['stays when the save changed something else', 'bad_text', 0],
      ['resumes once the save changed the text', null, 1],
    ])('with unsaved changes, %s', async (_case, reason, resumes) => {
      goLive.mockClear();
      const jump = vi.fn();
      const saveQuietly = vi
        .fn()
        .mockResolvedValue({ ...refused, stoppedReason: reason });
      const { result } = renderHook(
        () => useGoLive({ ...base, detail: refused, saveQuietly, jump, issues: [] }),
        { wrapper: Wrapper },
      );
      act(() => result.current.request());
      expect(result.current.asking).toBe(true);
      await act(() => result.current.confirm());
      expect(goLive).toHaveBeenCalledTimes(resumes);
      expect(jump).toHaveBeenCalledTimes(1 - resumes);
      expect(result.current.asking).toBe(false);
    });
  });
});
