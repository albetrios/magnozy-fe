import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get } }));

import { listAccountTags, listPlanLockedFeatures } from './edit.api.ts';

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

describe('listPlanLockedFeatures (#39)', () => {
  beforeEach(() => get.mockReset());

  /** One row of the capabilities answer, as magnozy-be sends it. */
  const row = (feature: string, isAllowed: boolean, reason: string | null) => ({
    feature,
    is_allowed: isAllowed,
    reason,
    plan_switch: null,
    permission: null,
    fix: null,
  });

  it("reads the account's capabilities and locks only what the plan lacks", async () => {
    get.mockResolvedValue({
      data: {
        features: [
          row('email_ask', false, 'plan_lacks_feature'),
          row('phone_ask', false, 'permission_not_granted'),
          row('reply_like_person', false, 'plan_lacks_feature'),
          row('comment_reply', true, null),
          row('story_reply', false, 'plan_lacks_feature'),
        ],
        blockers: [],
      },
    });
    await expect(listPlanLockedFeatures('cha_1')).resolves.toEqual([
      'email_ask',
      'reply_like_person',
    ]);
    expect(get.mock.calls[0]?.[0]).toMatch(
      /\/app\/social\/channel-accounts\/cha_1\/capabilities$/,
    );
  });

  it('locks nothing on a plan that has every part', async () => {
    get.mockResolvedValue({
      data: {
        features: [
          row('email_ask', true, null),
          row('phone_ask', true, null),
          row('reply_like_person', true, null),
        ],
      },
    });
    await expect(listPlanLockedFeatures('cha_1')).resolves.toEqual([]);
  });
});
