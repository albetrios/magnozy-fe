import { beforeEach, describe, expect, it, vi } from 'vitest';

const { get, patch } = vi.hoisted(() => ({ get: vi.fn(), patch: vi.fn() }));
vi.mock('@/core/http/fetch-client.ts', () => ({ apiClient: { get, patch } }));

import { listAccountTags, updateAutomation } from './edit.api.ts';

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

describe('updateAutomation', () => {
  it('answers the saved automation with what magnozy-be warns about (AU-T1)', async () => {
    const detail = '"offer" is also used by "Sale C". "Sale D" answers it.';
    patch.mockResolvedValue({
      data: {
        id: 'aut_1',
        name: 'Sale D',
        status: 'live',
        trigger_type: 'dm_keyword',
        channel_account_id: 'cha_1',
        keyword_match: 'contains',
        keywords: ['offer'],
        target_scope: 'any',
        target_instagram_media_id: null,
        target_instagram_story_id: null,
        target_starts_at: null,
        target_ends_at: null,
        active_starts_at: null,
        active_ends_at: null,
        starter_questions: [],
        ref_code: null,
        is_public_reply_enabled: false,
        public_reply_texts: [],
        is_public_reply_mention_enabled: false,
        is_reply_like_person_enabled: false,
        is_hide_comment_after_direct_message_enabled: false,
        updated_at: '2026-12-23T00:00:00Z',
        steps: {},
      },
      meta: { warnings: [{ reason: 'keyword_shared', field: 'keywords', detail }] },
    });
    const saved = await updateAutomation('aut_1', {}, '2026-12-22T00:00:00Z');
    expect(saved.detail.id).toBe('aut_1');
    expect(saved.warnings).toEqual([detail]);
  });
});
