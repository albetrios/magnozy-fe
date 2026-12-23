import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import { viewerTimeZone } from '@/lib/i18n/viewer-time-zone.ts';
import {
  apiErrorReasonOf,
  isNotFound,
  isRecordChanged,
} from '@/shared/errors/HttpError.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { draftOf, type EditorValues, sendPlanOf } from '../../broadcast-editor-model.ts';
import { hasStarted } from '../../broadcast-status.ts';
import * as api from '../../broadcasts-api.ts';
import type { Broadcast } from '../../broadcasts-contracts.ts';
import { broadcastsQueryKeys } from '../../broadcasts-query-keys.ts';

const t = (key: string, options?: Record<string, unknown>) =>
  i18n.t(key, { ns: BROADCASTS_NS, ...options });

/** How soon a count still running in magnozy-be's background is asked again. */
const COUNT_RETRY_MS = 1500;

/**
 * Who an audience reaches (`POST /segments/audience-count`): `null` while
 * nothing is picked. A count that runs past 2 seconds answers
 * `is_counting` — it is asked again, each time with a fresh key.
 */
export function useAudienceCount(
  accountId: string | null,
  selection: api.AudienceSelection | null,
) {
  const organizationId = useOrganizationId();
  return useAppQuery({
    queryKey: [
      ...broadcastsQueryKeys.account(organizationId, accountId),
      'audience-count',
      selection,
    ],
    queryFn: () =>
      api.countAudience(
        accountId ?? '',
        selection ?? { segment_id: '' },
        crypto.randomUUID(),
      ),
    enabled: organizationId !== null && accountId !== null && selection !== null,
    notifyOnError: false,
    refetchInterval: (query) => (query.state.data?.is_counting ? COUNT_RETRY_MS : false),
  });
}

/**
 * How many people each segment holds — one audience count per segment
 * (`null` until counted). The picker's per-row numbers.
 */
export function useSegmentCounts(
  accountId: string | null,
  segmentIds: readonly string[],
): (number | null)[] {
  const organizationId = useOrganizationId();
  return useQueries({
    queries: segmentIds.map((segmentId) => {
      const selection = api.segmentSelection(segmentId);
      return {
        queryKey: [
          ...broadcastsQueryKeys.account(organizationId, accountId),
          'audience-count',
          selection,
        ],
        queryFn: () => api.countAudience(accountId ?? '', selection, crypto.randomUUID()),
        enabled: organizationId !== null && accountId !== null,
        staleTime: 60_000,
        refetchInterval: (query: { state: { data?: { is_counting: boolean } } }) =>
          query.state.data?.is_counting ? COUNT_RETRY_MS : false,
      };
    }),
  }).map((result) =>
    result.data && !result.data.is_counting ? result.data.matched : null,
  );
}

/**
 * The values with every picked picture uploaded (`message-media`) and its `uploadId` set. A
 * file already uploaded by an earlier try (`uploaded`) is not sent again.
 */
async function withUploadedPictures(
  values: EditorValues,
  organizationId: string,
  uploaded: Map<File, string>,
): Promise<EditorValues> {
  const messages = await Promise.all(
    values.messages.map(async (message) => {
      const image = message.image;
      if (!image?.file || image.uploadId) return message;
      let uploadId = uploaded.get(image.file);
      if (uploadId === undefined) {
        uploadId = await api.uploadMessagePicture(image.file, organizationId);
        uploaded.set(image.file, uploadId);
      }
      return { ...message, image: { ...image, uploadId } };
    }),
  );
  return { ...values, messages };
}

/** What the editor asks for: keep a draft, or send it as its timing says. */
export interface EditorSave {
  values: EditorValues;
  intent: 'draft' | 'send';
}

/** magnozy-be's reason when an edit meets a broadcast that already started (contract C1, C2). */
const ALREADY_STARTED = 'broadcast_already_started';

/** Whether the broadcast is no longer on the schedule for another reason: cancelled or deleted. */
const isAlreadyOff = (error: unknown) =>
  isNotFound(error) || apiErrorReasonOf(error) === 'transition_not_allowed';

/** What a save did: the row it saved, and the broadcast it left alone because it had started. */
export interface EditorSaved {
  saved: Broadcast;
  /** `null` when nothing had started; its numbers say how many people already got it. */
  started: Broadcast | null;
}

/** "It already started: 1 of 6 people got it. …" — without the numbers while they are still 0. */
function startedKeptMessage(
  started: Broadcast,
  formatNumber: (value: number) => string,
): string {
  const { sent, matched } = started.numbers;
  if (matched === 0) return t(BROADCASTS_KEYS.editor.toast.startedKeptCounting);
  return t(BROADCASTS_KEYS.editor.toast.startedKept, {
    sent: formatNumber(sent),
    count: matched,
    formattedCount: formatNumber(matched),
  });
}

/**
 * Save the editor. A new broadcast is created once (a retry after a failed send updates the draft
 * it already made); a draft is updated; a scheduled or waiting one — which magnozy-be no longer
 * edits — has its values saved as a fresh draft first, and only then leaves the schedule: with Save
 * draft by its own cancel, with Send in the same request that sends the draft. Whatever is refused
 * on the way, it stays scheduled (#16). A picked picture is uploaded first and saved as an image
 * message before its text.
 *
 * @remarks
 * A broadcast that started meanwhile is never stopped (#17): the change stays a new draft, nothing
 * else is sent, and the toast says how many people already got it. `original` is the broadcast as
 * the page last read it; what the editor opened with decides what an edit replaces.
 *
 * An update sends the `updated_at` it builds on — the one the editor opened with, then the one
 * each save answers — so a save another tab made meanwhile answers `409 record_changed` (the
 * `api.recordChanged` toast) instead of being overwritten. A refused save keeps that base and
 * marks the broadcast's cached read stale, so the next opening starts from what was saved.
 */
export function useSaveBroadcast(accountId: string | null, original: Broadcast | null) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const timeZone = viewerTimeZone(useLocaleStore((state) => state.timeZone));
  const { formatNumber } = useLocaleFormat();
  /** The draft this editor saves over and the `updated_at` that save expects. */
  const base = useRef<{ id: string; updatedAt: string } | null>(
    original?.status === 'draft'
      ? { id: original.id, updatedAt: original.updated_at }
      : null,
  );
  // What the editor opened: after a 409 the page re-reads the broadcast and passes the new row
  // in, and a draft someone else scheduled meanwhile must not be taken off their schedule here.
  const opened = useRef(original);
  const offSchedule = useRef(false);
  const uploaded = useRef(new Map<File, string>());

  /** The scheduled broadcast this edit still has to take off the schedule, or `null`. */
  const toReplace = (): string | null => {
    const openedWith = opened.current;
    if (!openedWith || openedWith.status === 'draft' || offSchedule.current) return null;
    return original?.status === 'cancelled' ? null : openedWith.id;
  };

  /** The values saved as this editor's draft: made once, then updated. */
  const saveDraft = async (
    values: EditorValues,
    idempotencyKey: string,
  ): Promise<Broadcast> => {
    const draft = draftOf(
      await withUploadedPictures(values, organizationId ?? '', uploaded.current),
    );
    let saved: Broadcast;
    if (base.current) {
      const { id, updatedAt } = base.current;
      saved = await api.updateBroadcast(id, draft, updatedAt).catch((error: unknown) => {
        if (isRecordChanged(error)) {
          void queryClient.invalidateQueries({
            queryKey: broadcastsQueryKeys.one(organizationId, id),
          });
        }
        throw error;
      });
    } else {
      saved = await api.createBroadcast(accountId ?? '', draft, idempotencyKey);
    }
    base.current = { id: saved.id, updatedAt: saved.updated_at };
    return saved;
  };

  return useAppMutation({
    mutationFn: async ({ values, intent }: EditorSave, action): Promise<EditorSaved> => {
      const saved = await saveDraft(values, action.idempotencyKey);
      const replaced = toReplace();
      if (replaced !== null && original && hasStarted(original.status)) {
        return { saved, started: original };
      }
      try {
        if (intent === 'send') {
          const sent = await api.sendBroadcast(
            saved.id,
            {
              ...sendPlanOf(values, timeZone),
              ...(replaced === null ? {} : { replaces_broadcast_id: replaced }),
            },
            `${action.idempotencyKey}-send`,
          );
          offSchedule.current = true;
          return { saved: sent, started: null };
        }
        if (replaced !== null) {
          await api.cancelBroadcast(replaced, `${action.idempotencyKey}-cancel`, {
            onlyIfNotStarted: true,
          });
          offSchedule.current = true;
        }
        return { saved, started: null };
      } catch (error) {
        if (replaced === null) throw error;
        if (apiErrorReasonOf(error) === ALREADY_STARTED) {
          // Its numbers are a courtesy: the change is saved whether or not they can be read.
          const started = await api.getBroadcast(replaced).catch(() => opened.current);
          return { saved, started };
        }
        if (!isAlreadyOff(error)) throw error;
        // Someone else cancelled or deleted it: a draft is all there is to save, and the next
        // press of Send sends it on its own.
        offSchedule.current = true;
        if (intent === 'draft') return { saved, started: null };
        throw error;
      }
    },
    invalidateKeys: [broadcastsQueryKeys.all(organizationId)],
    successMessage: ({ saved, started }, { intent }) => {
      if (started) return startedKeptMessage(started, formatNumber);
      const name = saved.name;
      if (intent === 'draft') return t(BROADCASTS_KEYS.editor.toast.saved, { name });
      if (saved.status === 'sending')
        return t(BROADCASTS_KEYS.editor.toast.sending, { name });
      return t(BROADCASTS_KEYS.editor.toast.scheduled, { name });
    },
  });
}

/** Copy a broadcast into a new draft, named "Copy of …" in the current language. */
export function useDuplicateBroadcast() {
  const organizationId = useOrganizationId();
  return useAppMutation({
    mutationFn: (broadcast: Broadcast, action) =>
      api.duplicateBroadcast(
        broadcast.id,
        t(BROADCASTS_KEYS.editor.copyName, { name: broadcast.name }),
        action.idempotencyKey,
      ),
    invalidateKeys: [broadcastsQueryKeys.all(organizationId)],
    successMessage: (copy) => t(BROADCASTS_KEYS.toast.duplicated, { name: copy.name }),
  });
}
