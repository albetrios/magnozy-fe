import { beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, postMock, patchMock, deleteMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  patchMock: vi.fn(),
  deleteMock: vi.fn(),
}));
vi.mock('@/core/http/fetch-client.ts', () => ({
  apiClient: { get: getMock, post: postMock, patch: patchMock, delete: deleteMock },
}));

import type { AudienceRule } from './audience-filters.ts';
import {
  countAudienceSegment,
  deleteAudienceSegment,
  listAudienceSegments,
  renameAudienceSegment,
  sameRules,
  saveAudienceSegment,
} from './audience-segments.ts';

beforeEach(() => {
  getMock.mockReset();
  postMock.mockReset();
  patchMock.mockReset();
  deleteMock.mockReset();
});

/** One wire segment around `items`. */
function segmentRow(id: string, items: unknown[], op = 'and') {
  return { id, name: id, conditions: { op, items }, condition_count: items.length };
}

/** Answers each GET by its path. */
function answer(routes: Record<string, unknown[]>) {
  getMock.mockImplementation(async (path: string) => {
    const key = Object.keys(routes).find((one) => path.includes(one));
    return { data: key ? routes[key] : [], meta: { pagination: { has_more: false } } };
  });
}

describe('listAudienceSegments', () => {
  it('reads the account segments as rules and names their automations', async () => {
    answer({
      '/app/segments': [
        segmentRow('seg_flags', [
          { field: 'has_email', value: true },
          { field: 'in_automation', value: false },
          { field: 'tags', match: 'any', values: ['vip'] },
          { field: 'followers', min: 1001 },
          { field: 'came_in', via: 'first_automation', value: 'aut_1' },
        ]),
      ],
      '/app/automations': [{ id: 'aut_1', name: 'Welcome' }],
    });
    const [segment] = await listAudienceSegments('cha_1');
    expect(getMock.mock.calls[0]?.[0]).toContain(
      '/app/segments?channel_account_id=cha_1',
    );
    expect(segment?.rules).toEqual([
      { kind: 'email', value: 'has' },
      { kind: 'inFlow', value: 'no' },
      { kind: 'tags', match: 'any', values: ['vip'] },
      { kind: 'followers', compare: 'more', value: 1000 },
      { kind: 'sourceAutomation', automationId: 'aut_1', automationName: 'Welcome' },
    ]);
  });

  it('reads engagement and custom property conditions', async () => {
    answer({
      '/app/segments': [
        segmentRow('seg_eng', [
          { field: 'active', last_message_within_days: 14 },
          { field: 'commented', post: 'any', days: 7 },
          {
            op: 'or',
            items: [
              { field: 'has_email', value: true },
              { field: 'has_phone', value: true },
            ],
          },
          {
            field: 'property',
            property_id: 'cprop_1',
            operator: 'greater_than',
            value: 5,
          },
        ]),
      ],
      '/app/contact-properties': [
        { id: 'cprop_1', key: 'spend', label: 'Spend', type: 'number', options: null },
      ],
    });
    const [segment] = await listAudienceSegments('cha_1');
    expect(segment?.rules.map((rule) => rule.kind)).toEqual([
      'engMessage',
      'engComment',
      'engForm',
      'prop-cprop_1',
    ]);
    expect(segment?.rules[0]).toMatchObject({ days: 14, custom: true });
  });

  it('reads username and any-automation conditions', async () => {
    answer({
      '/app/segments': [
        segmentRow('seg_names', [
          { field: 'username', match: 'is', value: 'nora.prints' },
          { field: 'automation', state: 'ran' },
        ]),
      ],
    });
    const [segment] = await listAudienceSegments('cha_1');
    expect(segment?.rules).toEqual([
      { kind: 'username', match: 'exact', value: 'nora.prints' },
      { kind: 'engAuto', days: 7, automationId: '', post: '' },
    ]);
  });

  it('leaves out a segment the filter cannot say', async () => {
    answer({
      '/app/segments': [
        segmentRow(
          'seg_or',
          [
            { field: 'has_email', value: true },
            { field: 'has_phone', value: true },
          ],
          'or',
        ),
        segmentRow('seg_story', [{ field: 'story_activity', days: 7 }]),
        segmentRow('seg_ok', [{ field: 'has_phone', value: true }]),
      ],
    });
    const segments = await listAudienceSegments('cha_1');
    expect(segments.map((segment) => segment.id)).toEqual(['seg_ok']);
  });
});

describe('saveAudienceSegment', () => {
  it('posts the rules as a condition tree with the idempotency key', async () => {
    postMock.mockResolvedValue({ data: segmentRow('seg_new', []) });
    const rules: AudienceRule[] = [
      { kind: 'phone', value: 'has' },
      { kind: 'firstSeen', days: 30 },
      { kind: 'username', match: 'contains', value: 'ana' },
    ];
    const saved = await saveAudienceSegment('cha_1', 'Hot leads', rules, 'key_1');
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/segments'),
      {
        channel_account_id: 'cha_1',
        name: 'Hot leads',
        conditions: {
          op: 'and',
          items: [
            { field: 'has_phone', value: true },
            { field: 'active', first_seen_within_days: 30 },
            { field: 'username', match: 'contains', value: 'ana' },
          ],
        },
      },
      { idempotencyKey: 'key_1' },
    );
    expect(saved.id).toBe('seg_new');
  });

  it('refuses a filter with no condition at all', async () => {
    await expect(
      saveAudienceSegment(
        'cha_1',
        'Names',
        [
          { kind: 'username', match: 'contains', value: ' @ ' },
          { kind: 'tags', match: 'any', values: [] },
        ],
        'key_2',
      ),
    ).rejects.toThrow();
    expect(postMock).not.toHaveBeenCalled();
  });
});

describe('rename, delete and count', () => {
  it('calls the segment routes', async () => {
    postMock.mockResolvedValue({ data: { matched: 4, is_counting: false } });
    await renameAudienceSegment('seg_1', 'Warm');
    await deleteAudienceSegment('seg_1');
    const count = await countAudienceSegment('cha_1', 'seg_1', 'key_3');
    expect(patchMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/segments/seg_1'),
      {
        name: 'Warm',
      },
    );
    expect(deleteMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/segments/seg_1'),
    );
    expect(postMock).toHaveBeenCalledWith(
      expect.stringContaining('/app/segments/audience-count'),
      { channel_account_id: 'cha_1', segment_id: 'seg_1' },
      { idempotencyKey: 'key_3' },
    );
    expect(count.matched).toBe(4);
  });
});

describe('sameRules', () => {
  it('ignores order and compares content', () => {
    const email = { kind: 'email', value: 'has' } as const;
    const flow = { kind: 'inFlow', value: 'no' } as const;
    expect(sameRules([email, flow], [flow, email])).toBe(true);
    expect(sameRules([email], [flow])).toBe(false);
    expect(sameRules([], [email])).toBe(false);
  });

  it('ignores display-only fields such as names', () => {
    const named: AudienceRule = {
      kind: 'sourceAutomation',
      automationId: 'aut_1',
      automationName: 'Welcome',
    };
    expect(
      sameRules([named], [{ kind: 'sourceAutomation', automationId: 'aut_1' }]),
    ).toBe(true);
  });
});
