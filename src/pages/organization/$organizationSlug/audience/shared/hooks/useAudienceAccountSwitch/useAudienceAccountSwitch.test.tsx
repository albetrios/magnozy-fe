import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAudienceAccountSwitch } from './useAudienceAccountSwitch.ts';

/** The URL's search, as the mocked `useAudienceSearch` hands it back. */
const url = vi.hoisted(() => ({
  search: { q: '', tag: '', sort: 'recent', page: '' },
  setSearch: vi.fn(),
}));
vi.mock('../useAudienceSearch/index.ts', () => ({
  useAudienceSearch: () => ({ search: url.search, setSearch: url.setSearch }),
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
  beforeEach(() => {
    url.search = { q: 'sunny', tag: 'vip', sort: 'recent', page: 'cur_9' };
    url.setSearch.mockReset();
  });

  it('resets the page and clears the URL when another account is picked', () => {
    const { result, rerender, onSwitch } = renderSwitch('cha_1');
    rerender({ id: 'cha_1' });
    expect(onSwitch).not.toHaveBeenCalled();
    expect(url.setSearch).not.toHaveBeenCalled();
    expect(result.current.search).toBe(url.search);

    rerender({ id: 'cha_2' });
    expect(onSwitch).toHaveBeenCalledTimes(1);
    expect(url.setSearch).toHaveBeenCalledWith({ q: '', tag: '', page: '' });
  });

  it('hands back the search without the left account’s filter until the URL catches up', () => {
    const seen: { q: string; tag: string; page: string }[] = [];
    const onSwitch = vi.fn();
    const { result, rerender } = renderHook(
      ({ id }: { id: string }) => {
        const { search } = useAudienceAccountSwitch({ accountId: id, onSwitch });
        seen.push(search);
        return search;
      },
      { initialProps: { id: 'cha_1' } },
    );
    seen.length = 0;

    rerender({ id: 'cha_2' });
    // Every render of the new account, the switch render included, reads no filter.
    expect(seen.length).toBeGreaterThan(0);
    for (const search of seen) {
      expect(search).toMatchObject({ q: '', tag: '', page: '', sort: 'recent' });
    }

    // The URL has caught up: the next search typed shows.
    url.search = { q: '', tag: '', sort: 'recent', page: '' };
    rerender({ id: 'cha_2' });
    url.search = { q: 'rain', tag: '', sort: 'recent', page: '' };
    rerender({ id: 'cha_2' });
    expect(result.current.q).toBe('rain');
  });

  it('keeps the URL when the first account resolves, so a shared link keeps its filter', () => {
    const { result, rerender, onSwitch } = renderSwitch(null);
    rerender({ id: 'cha_1' });
    expect(onSwitch).toHaveBeenCalledTimes(1);
    expect(url.setSearch).not.toHaveBeenCalled();
    expect(result.current.search).toMatchObject({
      q: 'sunny',
      tag: 'vip',
      page: 'cur_9',
    });
  });
});
