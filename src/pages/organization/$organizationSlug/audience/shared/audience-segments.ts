import i18n from '@/lib/i18n/i18n.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../audience.constants.ts';
import type { AudienceRule } from './audience-filters.ts';

/** A saved audience filter (audience.md › Segment dropdown). */
export interface AudienceSegment {
  id: string;
  name: string;
  rules: AudienceRule[];
}

/** The segments each account holds in this session (the fixture's store). */
const store = new Map<string, AudienceSegment[]>();
let nextId = 1;

/** The prototype's three saved segments, named in the current language. */
function seed(): AudienceSegment[] {
  const name = (key: string) => i18n.t(key, { ns: AUDIENCE_NS });
  return [
    {
      id: 'seg_email',
      name: name(AUDIENCE_KEYS.segments.seedEmail),
      rules: [{ kind: 'email', value: 'has' }],
    },
    {
      id: 'seg_vip',
      name: name(AUDIENCE_KEYS.segments.seedVip),
      rules: [{ kind: 'tags', match: 'any', values: ['vip'] }],
    },
    {
      id: 'seg_no_flow',
      name: name(AUDIENCE_KEYS.segments.seedNoFlow),
      rules: [{ kind: 'inFlow', value: 'no' }],
    },
  ];
}

function segmentsOf(accountId: string): AudienceSegment[] {
  const current = store.get(accountId);
  if (current) return current;
  const seeded = seed();
  store.set(accountId, seeded);
  return seeded;
}

/*
 * REPLACE_WITH_API: meepzo-be stores segments as condition trees
 * (GET/POST/PATCH/DELETE /api/v1/app/segments, `serializeSegment`), which the
 * broadcast editor already lists. The audience page keeps its own filter
 * rules, so until the rules ↔ conditions mapping lands these four calls work
 * on an in-session fixture store seeded with the prototype's segments.
 */

/** The account's segments. REPLACE_WITH_API: GET /api/v1/app/segments?channel_account_id= */
export function listAudienceSegments(accountId: string): Promise<AudienceSegment[]> {
  return Promise.resolve([...segmentsOf(accountId)]);
}

/** Saves the rules as a segment. REPLACE_WITH_API: POST /api/v1/app/segments */
export function saveAudienceSegment(
  accountId: string,
  name: string,
  rules: readonly AudienceRule[],
): Promise<AudienceSegment> {
  const segment = { id: `seg_${String(nextId++)}`, name, rules: [...rules] };
  store.set(accountId, [...segmentsOf(accountId), segment]);
  return Promise.resolve(segment);
}

/** Renames one. REPLACE_WITH_API: PATCH /api/v1/app/segments/{id} { name } */
export function renameAudienceSegment(
  accountId: string,
  id: string,
  name: string,
): Promise<AudienceSegment | null> {
  let renamed: AudienceSegment | null = null;
  store.set(
    accountId,
    segmentsOf(accountId).map((segment) => {
      if (segment.id !== id) return segment;
      renamed = { ...segment, name };
      return renamed;
    }),
  );
  return Promise.resolve(renamed);
}

/** Deletes one. REPLACE_WITH_API: DELETE /api/v1/app/segments/{id} */
export function deleteAudienceSegment(accountId: string, id: string): Promise<void> {
  store.set(
    accountId,
    segmentsOf(accountId).filter((segment) => segment.id !== id),
  );
  return Promise.resolve();
}

/** Pure: two rule sets mean the same filter (order aside). */
export function sameRules(
  left: readonly AudienceRule[],
  right: readonly AudienceRule[],
): boolean {
  if (left.length !== right.length) return false;
  const key = (rules: readonly AudienceRule[]) =>
    rules
      .map((rule) => JSON.stringify(rule))
      .sort((first, second) => first.localeCompare(second))
      .join('|');
  return key(left) === key(right);
}
