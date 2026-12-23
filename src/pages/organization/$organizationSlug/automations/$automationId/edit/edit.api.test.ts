import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import { listAccountTags } from './edit.api.ts';

describe('listAccountTags', () => {
  beforeEach(() => get.mockReset());

  it("reads the account's tags with how many contacts carry each", async () => {
    get.mockResolvedValue({ data: [{ name: 'vip', contact_count: 12 }] });
    await expect(listAccountTags('cha_1')).resolves.toEqual([{ name: 'vip', count: 12 }]);
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/contact-tags\?channel_account_id=cha_1$/,
    );
  });
});
