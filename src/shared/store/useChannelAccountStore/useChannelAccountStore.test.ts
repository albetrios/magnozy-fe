import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  CHANNEL_ACCOUNT_STORAGE_KEY,
  useChannelAccountStore,
  useCurrentChannelAccountId,
} from './useChannelAccountStore.ts';

beforeEach(() => {
  localStorage.removeItem(CHANNEL_ACCOUNT_STORAGE_KEY);
  useChannelAccountStore.setState({ accountIdByOrganization: {} });
});

describe('useChannelAccountStore (D26)', () => {
  it('starts with no account picked', () => {
    const { result } = renderHook(() => useCurrentChannelAccountId('org-a'));
    expect(result.current).toBeNull();
  });

  it('keeps one current account per workspace', () => {
    const { selectAccount } = useChannelAccountStore.getState();
    act(() => {
      selectAccount('org-a', 'acct-1');
      selectAccount('org-b', 'acct-9');
    });
    expect(useChannelAccountStore.getState().accountIdByOrganization).toEqual({
      'org-a': 'acct-1',
      'org-b': 'acct-9',
    });
  });

  it('seeds from lastUsedAccountId only when this device has no pick', () => {
    const { seedAccount, selectAccount } = useChannelAccountStore.getState();
    act(() => seedAccount('org-a', 'acct-last'));
    expect(useChannelAccountStore.getState().accountIdByOrganization['org-a']).toBe(
      'acct-last',
    );
    act(() => {
      selectAccount('org-a', 'acct-picked');
      seedAccount('org-a', 'acct-last');
      seedAccount('org-b', null);
    });
    expect(useChannelAccountStore.getState().accountIdByOrganization).toEqual({
      'org-a': 'acct-picked',
    });
  });

  it('forgets a workspace’s account', () => {
    const { selectAccount, clearAccount } = useChannelAccountStore.getState();
    act(() => {
      selectAccount('org-a', 'acct-1');
      clearAccount('org-a');
    });
    expect(useChannelAccountStore.getState().accountIdByOrganization).toEqual({});
  });

  it('persists ids only, on this device', () => {
    act(() => useChannelAccountStore.getState().selectAccount('org-a', 'acct-1'));
    const saved = JSON.parse(localStorage.getItem(CHANNEL_ACCOUNT_STORAGE_KEY) ?? '{}');
    expect(saved.state).toEqual({ accountIdByOrganization: { 'org-a': 'acct-1' } });
  });

  it('drops a corrupt save instead of reaching the page', async () => {
    localStorage.setItem(
      CHANNEL_ACCOUNT_STORAGE_KEY,
      JSON.stringify({ state: { accountIdByOrganization: { 'org-a': 42 } }, version: 1 }),
    );
    await useChannelAccountStore.persist.rehydrate();
    expect(useChannelAccountStore.getState().accountIdByOrganization).toEqual({});
  });
});
