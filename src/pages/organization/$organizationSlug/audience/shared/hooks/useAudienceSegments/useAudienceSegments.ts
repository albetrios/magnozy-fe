import { hashKey, type QueryKey, useQueries } from '@tanstack/react-query';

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

/** How soon a count still running in magnozy-be's background is asked again. */
const COUNT_RETRY_MS = 1500;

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
 * contacts list under those rules (the segment menu's counts; `[]` is All).
 */
export function useRuleCounts(
  accountId: string | null,
  search: AudienceSearch,
  ruleSets: readonly (readonly AudienceRule[])[],
  anchor: number,
): (number | null)[] {
  const organizationId = useOrganizationId();
  const base = { q: '', tag: '', sort: search.sort };
  const countKey = (query: Record<string, string>) =>
    [...audienceQueryKeys.lists(organizationId, accountId), 'count', query] as const;
  const { distinct, slots } = distinctByQueryKey(
    ruleSets.map((rules) => contactListQuery(base, rules, anchor)),
    countKey,
  );
  const results = useQueries({
    queries: distinct.map((query) => ({
      queryKey: countKey(query),
      queryFn: () => listContacts(accountId ?? '', query, undefined),
      enabled: organizationId !== null && accountId !== null,
      staleTime: 60_000,
    })),
  });
  return slots.map((slot) => {
    const data = results[slot]?.data;
    return data ? (data.estimatedTotal ?? data.rows.length) : null;
  });
}

/**
 * How many people each saved segment holds — one audience count per segment
 * (`POST /segments/audience-count`; `null` until counted).
 */
export function useSegmentCounts(
  accountId: string | null,
  segmentIds: readonly string[],
): (number | null)[] {
  const organizationId = useOrganizationId();
  const countKey = (segmentId: string) =>
    [...segmentsKey(organizationId, accountId), 'audience-count', segmentId] as const;
  const { distinct, slots } = distinctByQueryKey(segmentIds, countKey);
  const results = useQueries({
    queries: distinct.map((segmentId) => ({
      queryKey: countKey(segmentId),
      queryFn: () =>
        segments.countAudienceSegment(accountId ?? '', segmentId, crypto.randomUUID()),
      enabled: organizationId !== null && accountId !== null,
      staleTime: 60_000,
      refetchInterval: (query: { state: { data?: { is_counting: boolean } } }) =>
        query.state.data?.is_counting ? COUNT_RETRY_MS : false,
    })),
  });
  return slots.map((slot) => {
    const data = results[slot]?.data;
    return data && !data.is_counting ? data.matched : null;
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
