import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { HealthProblem } from '../../shared/automation-contracts.ts';
import { useProblemFix } from './useProblemFix.ts';

vi.mock('../../shared/automation-api.ts', () => ({
  retryFailedMessages: vi.fn(async () => {}),
}));

const problem = (kind: HealthProblem['kind']): HealthProblem => ({
  id: 'hlpr_1',
  kind,
  automation: { id: 'aut_1', name: 'Send the guide' },
  channelConnectionId: null,
  reasons: [],
});

describe('useProblemFix', () => {
  it('reconnects account problems', async () => {
    const options = { onReconnect: vi.fn(), onOpen: vi.fn(), onRetried: vi.fn() };
    const { result } = renderHook(() => useProblemFix(options));
    await act(() => result.current.fix(problem('token_expired')));
    expect(options.onReconnect).toHaveBeenCalled();
  });

  it('opens the automation of a deleted post', async () => {
    const options = { onReconnect: vi.fn(), onOpen: vi.fn(), onRetried: vi.fn() };
    const { result } = renderHook(() => useProblemFix(options));
    await act(() => result.current.fix(problem('post_unavailable')));
    expect(options.onOpen).toHaveBeenCalledWith('aut_1', 'post_unavailable');
  });

  it('retries failing messages', async () => {
    const options = { onReconnect: vi.fn(), onOpen: vi.fn(), onRetried: vi.fn() };
    const { result } = renderHook(() => useProblemFix(options));
    await act(() => result.current.fix(problem('delivery_failing')));
    expect(options.onRetried).toHaveBeenCalled();
    expect(result.current.busyId).toBeNull();
  });
});
