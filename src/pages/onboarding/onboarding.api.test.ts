import { afterEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/core/http/api.ts';

import { listOnboardingAccounts } from './onboarding.api.ts';

vi.mock('@/core/http/api.ts', () => ({ api: { get: vi.fn(), post: vi.fn() } }));

afterEach(() => {
  vi.resetAllMocks();
});

describe('listOnboardingAccounts', () => {
  it('reads the pause of each account as magnozy-be names it', async () => {
    vi.mocked(api.get).mockResolvedValue({
      data: [
        { id: 'cha_paused', display_name: 'nora', is_paused: true },
        { id: 'cha_answering', display_name: 'nora.two', is_paused: false },
        { id: 'cha_unnamed' },
        null,
      ],
    } as never);

    expect(await listOnboardingAccounts()).toEqual([
      { id: 'cha_paused', handle: 'nora', isPaused: true },
      { id: 'cha_answering', handle: 'nora.two', isPaused: false },
      { id: 'cha_unnamed', handle: 'cha_unnamed', isPaused: false },
    ]);
  });
});
