import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  useGettingStartedHidden,
  useGettingStartedStore,
} from './useGettingStartedStore.ts';

const hide = (accountId: string, hidden: boolean) =>
  act(() => useGettingStartedStore.getState().setHidden(accountId, hidden));

beforeEach(() => {
  localStorage.clear();
  useGettingStartedStore.setState({ hiddenByAccount: {} });
});

describe('useGettingStartedStore (#31, #33)', () => {
  it('keeps each account its own choice across a switch and a reload', () => {
    const card = renderHook(({ id }) => useGettingStartedHidden(id), {
      initialProps: { id: 'cha_one' },
    });
    hide('cha_one', true);
    expect(card.result.current).toBe(true);
    card.rerender({ id: 'cha_two' });
    expect(card.result.current).toBe(false);

    // A reload: only the device's memory is left.
    act(() => useGettingStartedStore.setState({ hiddenByAccount: {} }));
    card.rerender({ id: 'cha_one' });
    expect(card.result.current).toBe(true);
  });

  it('reads a card hidden before this store existed, and shows it again for good', () => {
    localStorage.setItem('magnozy.gettingStarted.hidden.cha_one', '1');
    const { result } = renderHook(() => useGettingStartedHidden('cha_one'));
    expect(result.current).toBe(true);
    hide('cha_one', false);
    expect(result.current).toBe(false);
    expect(localStorage.getItem('magnozy.gettingStarted.hidden.cha_one')).toBeNull();
  });

  it('hides for the visit when the device keeps nothing, and is never hidden without an account', () => {
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('private mode');
    });
    const { result } = renderHook(() => useGettingStartedHidden('cha_one'));
    hide('cha_one', true);
    expect(result.current).toBe(true);
    write.mockRestore();
    expect(renderHook(() => useGettingStartedHidden(null)).result.current).toBe(false);
  });
});
