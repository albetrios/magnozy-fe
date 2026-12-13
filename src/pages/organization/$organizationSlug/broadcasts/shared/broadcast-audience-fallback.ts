import i18n from '@/lib/i18n/i18n.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../broadcasts.constants.ts';
import type { ConditionTree, ContactTag, Segment } from './broadcasts-contracts.ts';

/**
 * The editor's audience pickers when meepzo-be's catalogs answer empty.
 *
 * REPLACE_WITH_API: GET /api/v1/app/segments?channel_account_id= — the Audience
 * page keeps its saved segments in a frontend fixture until meepzo-be maps its
 * filter rules onto condition trees, so the real list is empty while Audience
 * shows three. Until then the editor offers the same three, each carried as
 * its condition tree (a fixture id is never sent as `segment_id`).
 *
 * REPLACE_WITH_API: GET /api/v1/app/contact-tags?channel_account_id= — a tag
 * written straight onto contacts may be missing from the tag catalog; the
 * editor then counts the tags on the account's first contacts page.
 */

/** The id prefix of a fixture segment. */
const FIXTURE_PREFIX = 'fixture_seg_';

/** The prototype's three saved segments, as condition trees. */
const FIXTURE_TREES: Record<string, { nameKey: string; tree: ConditionTree }> = {
  [`${FIXTURE_PREFIX}email`]: {
    nameKey: BROADCASTS_KEYS.editor.audience.seedEmail,
    tree: { op: 'and', items: [{ field: 'has_email', value: true }] },
  },
  [`${FIXTURE_PREFIX}vip`]: {
    nameKey: BROADCASTS_KEYS.editor.audience.seedVip,
    // `all` (same people as `any` for one tag) keeps it apart from a plain
    // "Tags: vip" pick, so a saved tag broadcast reopens as tags, not this.
    tree: { op: 'and', items: [{ field: 'tags', match: 'all', values: ['vip'] }] },
  },
  [`${FIXTURE_PREFIX}no_flow`]: {
    nameKey: BROADCASTS_KEYS.editor.audience.seedNoFlow,
    tree: { op: 'and', items: [{ field: 'in_automation', value: false }] },
  },
};

/** The fixture segments, named in the current language. */
export function fixtureSegments(): Segment[] {
  return Object.entries(FIXTURE_TREES).map(([id, { nameKey, tree }]) => ({
    id,
    name: i18n.t(nameKey, { ns: BROADCASTS_NS }),
    conditions: tree,
    condition_count: tree.items.length,
  }));
}

/** A fixture segment's tree, or `null` for a real segment id. */
export function fixtureSegmentTree(segmentId: string): ConditionTree | null {
  return FIXTURE_TREES[segmentId]?.tree ?? null;
}

/** The fixture segment a saved tree came from, or `null`. */
export function fixtureSegmentIdOf(tree: ConditionTree | null): string | null {
  if (!tree) return null;
  const wanted = JSON.stringify(tree);
  for (const [id, fixture] of Object.entries(FIXTURE_TREES)) {
    if (JSON.stringify(fixture.tree) === wanted) return id;
  }
  return null;
}

/** Pure: each tag on the contacts with how many carry it, most used first. */
export function tagsFromContacts(
  contacts: readonly { tags?: readonly string[] }[],
): ContactTag[] {
  const counts = new Map<string, number>();
  for (const contact of contacts) {
    for (const tag of new Set(contact.tags ?? [])) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, contact_count: count }))
    .sort(
      (left, right) =>
        right.contact_count - left.contact_count || left.tag.localeCompare(right.tag),
    );
}
