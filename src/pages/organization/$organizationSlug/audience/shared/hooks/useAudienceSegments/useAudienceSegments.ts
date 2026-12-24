import {
  hashKey,
  type QueryKey,
  useQueries,
  useQueryClient,
} from '@tanstack/react-query';

import i18n from '@/lib/i18n/i18n.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';
import type { AudienceSearch } from '../../../audience.search.ts';
import { listContacts } from '../../audience-api.ts';
import { type AudienceRule, contactListQuery } from '../../audience-filters.ts';
import { audienceQueryKeys } from '../../audience-query-keys.ts';
import * as segments from '../../audience-segments.ts';

const t = (key: string, values: Record<string, string>) =>
  i18n.t(key, { ns: AUDIENCE_NS, ...values });

function segmentsKey(organizationId: string | null, accountId: string | null) {
  return [...audienceQueryKeys.account(organizationId, accountId), 'segments'] as const;
}

/**
 * The entries of a list whose query keys differ, and for each entry the slot of its key among
 * them. `useQueries` warns ("Duplicate Queries found") and shares one observer when two entries
 * hash alike — the menu's All (`[]`) and an empty filter are the same count — so each key is
 * asked once and its answer fanned back to every entry that named it.
 */
function distinctByQueryKey<Entry>(
  entries: readonly Entry[],
  queryKeyOf: (entry: Entry) => QueryKey,
): { distinct: Entry[]; slots: number[] } {
  const slotByHash = new Map<string, number>();
  const distinct: Entry[] = [];
  const slots = entries.map((entry) => {
    const hash = hashKey(queryKeyOf(entry));
    let slot = slotByHash.get(hash);
    if (slot === undefined) {
      slot = distinct.push(entry) - 1;
      slotByHash.set(hash, slot);
    }
    return slot;
  });
  return { distinct, slots };
}

/** The account's saved segments. */
export function useAudienceSegments(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: segmentsKey(organizationId, accountId),
    queryFn: () => segments.listAudienceSegments(accountId ?? ''),
    enabled: organizationId !== null && accountId !== null,
  });
}

/**
 * The saved segments that name a tag, read while Manage tags is open (`enabled`) and
 * afresh each time it opens: a teammate may have saved one meanwhile. A failed read is
 * silent — the tag's own `used_by` count still warns.
 */
export function useSegmentTags(accountId: string | null, enabled: boolean) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [...segmentsKey(organizationId, accountId), 'tags'],
    queryFn: () => segments.listSegmentTags(accountId ?? ''),
    enabled: enabled && organizationId !== null && accountId !== null,
    staleTime: 0,
    notifyOnError: false,
  });
}

/**
 * How many people each rule set holds — magnozy-be's estimated total of the
 * contacts list under those rules (the segment menu's counts: `[]` is All, a
 * saved segment counts its own rules, so its number is the list it opens).
 * Each distinct rule set is one list request; with `enabled` off nothing is
 * asked, a count already cached is still read, and an invalidated or old one only
 * goes stale until it is enabled again — the menu then shows the last number until
 * the new one answers.
 */
export function useRuleCounts(
  accountId: string | null,
  search: AudienceSearch,
  ruleSets: readonly (readonly AudienceRule[])[],
  enabled = true,
): (number | null)[] {
  const organizationId = useOrganizationId();
  const base = { q: '', tag: '', sort: search.sort };
  const countKey = ({ query }: { query: Record<string, string> }) =>
    audienceQueryKeys.count(organizationId, accountId, query);
  const { distinct, slots } = distinctByQueryKey(
    ruleSets.map((rules) => ({ query: contactListQuery(base, rules) })),
    countKey,
  );
  const results = useQueries({
    queries: distinct.map(({ query }) => ({
      queryKey: countKey({ query }),
      queryFn: () => listContacts(accountId ?? '', query, undefined),
      enabled: enabled && organizationId !== null && accountId !== null,
      staleTime: 60_000,
    })),
  });
  return slots.map((slot) => {
    const data = results[slot]?.data;
    return data ? (data.estimatedTotal ?? data.rows.length) : null;
  });
}

/**
 * Marks a rule set's list and count old, so picking it reads both again together: its number is the
 * list it opens (#50) also when the page stayed open into a new day and the same rules now match
 * other people ("today").
 */
export function useReadRulesAgain(accountId: string | null, search: AudienceSearch) {
  const queryClient = useQueryClient();
  const organizationId = useOrganizationId();
  return (rules: readonly AudienceRule[]) => {
    const lists = audienceQueryKeys.lists(organizationId, accountId);
    const asked = hashKey([contactListQuery(search, rules)]);
    const counted = contactListQuery({ q: '', tag: '', sort: search.sort }, rules);
    // Every page of this very query: a key prefix would also match a query that only holds it
    // ("All" is part of every filtered list), and read the list being left again.
    void queryClient.invalidateQueries({
      queryKey: lists,
      predicate: ({ queryKey }) => hashKey([queryKey[lists.length]]) === asked,
    });
    void queryClient.invalidateQueries({
      queryKey: audienceQueryKeys.count(organizationId, accountId, counted),
      exact: true,
    });
  };
}

/** Save the current rules as a segment. */
export function useSaveSegment(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (vars: { name: string; rules: readonly AudienceRule[] }, action) =>
      segments.saveAudienceSegment(
        accountId ?? '',
        vars.name,
        vars.rules,
        action.idempotencyKey,
      ),
    invalidateKeys: [segmentsKey(organizationId, accountId)],
    successMessage: (segment) => t(AUDIENCE_KEYS.segments.saved, { name: segment.name }),
  });
}

/** Rename a segment. */
export function useRenameSegment(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (vars: { id: string; name: string }) =>
      segments.renameAudienceSegment(vars.id, vars.name),
    invalidateKeys: [segmentsKey(organizationId, accountId)],
    successMessage: (_data, vars) =>
      t(AUDIENCE_KEYS.segments.renamed, { name: vars.name }),
  });
}

/** Delete a segment (its people stay). */
export function useDeleteSegment(accountId: string | null) {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (segment: segments.AudienceSegment) =>
      segments.deleteAudienceSegment(segment.id),
    invalidateKeys: [segmentsKey(organizationId, accountId)],
    successMessage: (_data, segment) =>
      t(AUDIENCE_KEYS.segments.deleted, { name: segment.name }),
  });
}
