import { describe, expect, it } from 'vitest';

import {
  deleteAudienceSegment,
  listAudienceSegments,
  renameAudienceSegment,
  sameRules,
  saveAudienceSegment,
} from './audience-segments.ts';

describe('audience segments fixture', () => {
  it('seeds the three prototype segments per account', async () => {
    const segments = await listAudienceSegments('acct_seed');
    expect(segments.map((segment) => segment.id)).toEqual([
      'seg_email',
      'seg_vip',
      'seg_no_flow',
    ]);
  });

  it('saves, renames and deletes', async () => {
    const saved = await saveAudienceSegment('acct_crud', 'Hot leads', [
      { kind: 'phone', value: 'has' },
    ]);
    expect(await listAudienceSegments('acct_crud')).toContainEqual(saved);
    const renamed = await renameAudienceSegment('acct_crud', saved.id, 'Warm leads');
    expect(renamed?.name).toBe('Warm leads');
    await deleteAudienceSegment('acct_crud', saved.id);
    const left = await listAudienceSegments('acct_crud');
    expect(left.some((segment) => segment.id === saved.id)).toBe(false);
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
});
