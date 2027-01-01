import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import {
  automationTotalsOf,
  automationTotalsQueryKey,
  getAutomationTotals,
} from './automation-totals-api.ts';

describe('automation totals', () => {
  beforeEach(() => get.mockReset());

  it('reads meta.totals of the smallest page of one account', async () => {
    get.mockResolvedValue({
      data: [],
      meta: { totals: { live_count: 3, runs_started: 4900 } },
    });
    await expect(getAutomationTotals('cha_1')).resolves.toEqual({
      liveCount: 3,
      runsStarted: 4900,
    });
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/automations\?channel_account_id=cha_1&limit=1$/,
    );
  });

  it('counts the ones answering now when magnozy-be says how many (AU-L2)', async () => {
    get.mockResolvedValue({
      data: [],
      meta: { totals: { live_count: 3, answering_count: 1, runs_started: 9 } },
    });
    await expect(getAutomationTotals('cha_1')).resolves.toEqual({
      liveCount: 1,
      runsStarted: 9,
    });
  });

  it('fails on a page without totals', async () => {
    get.mockResolvedValue({ data: [], meta: {} });
    await expect(getAutomationTotals('cha_1')).rejects.toThrow();
  });

  it('reads the totals any page of the list carries, or null', () => {
    const totals = { live_count: 3, answering_count: 1, runs_started: 9 };
    expect(automationTotalsOf({ totals })).toEqual({ liveCount: 1, runsStarted: 9 });
    expect(automationTotalsOf({})).toBeNull();
    expect(automationTotalsOf(undefined)).toBeNull();
  });

  it('keys the totals inside the automations family', () => {
    expect(automationTotalsQueryKey('cha_1')).toEqual(['automations', 'totals', 'cha_1']);
  });
});
