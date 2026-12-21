import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAudienceAccountSwitch } from './useAudienceAccountSwitch.ts';

const { setSearch } = vi.hoisted(() => ({ setSearch: vi.fn() }));
vi.mock('../useAudienceSearch/index.ts', () => ({
  useAudienceSearch: () => ({ search: {}, setSearch }),
}));

function renderSwitch(accountId: string | null) {
  const onSwitch = vi.fn();
  const view = renderHook(
    ({ id }: { id: string | null }) =>
      useAudienceAccountSwitch({ accountId: id, onSwitch }),
    { initialProps: { id: accountId } },
  );
  return { ...view, onSwitch };
}

describe('useAudienceAccountSwitch (#54)', () => {
  beforeEach(() => setSearch.mockReset());

  it('resets the page and clears the URL when another account is picked', () => {
    const { rerender, onSwitch } = renderSwitch('cha_1');
    rerender({ id: 'cha_1' });
    expect(onSwitch).not.toHaveBeenCalled();
    expect(setSearch).not.toHaveBeenCalled();

    rerender({ id: 'cha_2' });
    expect(onSwitch).toHaveBeenCalledTimes(1);
    expect(setSearch).toHaveBeenCalledWith({ q: '', tag: '', page: '' });
  });

  it('keeps the URL when the first account resolves, so a shared link keeps its filter', () => {
    const { rerender, onSwitch } = renderSwitch(null);
    rerender({ id: 'cha_1' });
    expect(onSwitch).toHaveBeenCalledTimes(1);
    expect(setSearch).not.toHaveBeenCalled();
  });
});
