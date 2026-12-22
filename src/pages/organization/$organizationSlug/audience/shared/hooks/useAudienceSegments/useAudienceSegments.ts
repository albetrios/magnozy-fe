import {
  hashKey,
  type QueryClient,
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
import { type ContactPage, listContacts } from '../../audience-api.ts';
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

/**
 * The newest answer the cache holds for one rule set, under any anchor — the
 * count queries carry the rule set's id in `meta.ruleSetId`, so an earlier
 * minute's count of the same rules is found without knowing that minute.
 */
function lastAnsweredCount(
  queryClient: QueryClient,
  countsKey: QueryKey,
  ruleSetId: string,
): ContactPage | undefined {
  let newest: { data: ContactPage; at: number } | undefined;
  for (const query of queryClient.getQueryCache().findAll({ queryKey: countsKey })) {
    const data = query.state.data as ContactPage | undefined;
    if (query.meta?.ruleSetId !== ruleSetId || data === undefined) continue;
    if (!newest || query.state.dataUpdatedAt > newest.at) {
      newest = { data, at: query.state.dataUpdatedAt };
    }
  }
  return newest?.data;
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
 * How many people each rule set holds — magnozy-be's estimated total of the
 * contacts list under those rules (the segment menu's counts: `[]` is All, a
 * saved segment counts its own rules, so its number is the list it opens).
 * Each distinct rule set is one list request; with `enabled` off nothing is
 * asked, a count already cached is still read, and an invalidated one only goes
 * stale until it is enabled again. A count whose key moved (the menu's anchor
 * is a new minute at each opening) shows the last number the cache holds for
 * the same rules until the new one answers, rather than none. (`keepPreviousData`
 * cannot: `useQueries` gives a moved key a new observer, which has no previous data.)
 */
export function useRuleCounts(
  accountId: string | null,
  search: AudienceSearch,
  ruleSets: readonly (readonly AudienceRule[])[],
  anchor: number,
  enabled = true,
): (number | null)[] {
  const queryClient = useQueryClient();
  const organizationId = useOrganizationId();
  const base = { q: '', tag: '', sort: search.sort };
  const countsKey = audienceQueryKeys.counts(organizationId, accountId);
  const countKey = ({ query }: { query: Record<string, string> }) =>
    audienceQueryKeys.count(organizationId, accountId, query);
  const { distinct, slots } = distinctByQueryKey(
    ruleSets.map((rules) => ({
      query: contactListQuery(base, rules, anchor),
      ruleSetId: hashKey([search.sort, rules]),
    })),
    countKey,
  );
  const results = useQueries({
    queries: distinct.map(({ query, ruleSetId }) => ({
      queryKey: countKey({ query }),
      queryFn: () => listContacts(accountId ?? '', query, undefined),
      enabled: enabled && organizationId !== null && accountId !== null,
      staleTime: 60_000,
      meta: { ruleSetId },
      placeholderData: () => lastAnsweredCount(queryClient, countsKey, ruleSetId),
    })),
  });
  return slots.map((slot) => {
    const data = results[slot]?.data;
    return data ? (data.estimatedTotal ?? data.rows.length) : null;
  });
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
