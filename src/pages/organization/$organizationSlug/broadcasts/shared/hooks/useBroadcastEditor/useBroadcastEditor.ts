import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useRef } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import { viewerTimeZone } from '@/lib/i18n/viewer-time-zone.ts';
import { isRecordChanged } from '@/shared/errors/HttpError.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { draftOf, type EditorValues, sendPlanOf } from '../../broadcast-editor-model.ts';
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

/**
 * Save the editor. A new broadcast is created once (a retry after a failed
 * send updates the draft it already made); a draft is updated; a scheduled
 * or waiting one — which magnozy-be no longer edits — is cancelled and its
 * values saved as a fresh draft ("Save draft takes it off the schedule"). A picked picture
 * is uploaded first and saved as an image message before its text.
 * Then, to send, the draft goes out now, at its time, or when chats open.
 *
 * @remarks
 * An update sends the `updated_at` it builds on — the one the editor opened with, then the one
 * each save answers — so a save another tab made meanwhile answers `409 record_changed` (the
 * `api.recordChanged` toast) instead of being overwritten. A refused save keeps that base and
 * marks the broadcast's cached read stale, so the next opening starts from what was saved.
 */
export function useSaveBroadcast(accountId: string | null, original: Broadcast | null) {
  const organizationId = useOrganizationId();
  const queryClient = useQueryClient();
  const timeZone = viewerTimeZone(useLocaleStore((state) => state.timeZone));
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
  return useAppMutation({
    mutationFn: async ({ values, intent }: EditorSave, action) => {
      const openedWith = opened.current;
      if (openedWith && openedWith.status !== 'draft' && !offSchedule.current) {
        await api.cancelBroadcast(openedWith.id, `${action.idempotencyKey}-cancel`);
        offSchedule.current = true;
      }
      const draft = draftOf(
        await withUploadedPictures(values, organizationId ?? '', uploaded.current),
      );
      let saved: Broadcast;
      if (base.current) {
        const { id, updatedAt } = base.current;
        saved = await api
          .updateBroadcast(id, draft, updatedAt)
          .catch((error: unknown) => {
            if (isRecordChanged(error)) {
              void queryClient.invalidateQueries({
                queryKey: broadcastsQueryKeys.one(organizationId, id),
              });
            }
            throw error;
          });
      } else {
        saved = await api.createBroadcast(accountId ?? '', draft, action.idempotencyKey);
      }
      base.current = { id: saved.id, updatedAt: saved.updated_at };
      if (intent === 'send') {
        saved = await api.sendBroadcast(
          saved.id,
          sendPlanOf(values, timeZone),
          `${action.idempotencyKey}-send`,
        );
      }
      return saved;
    },
    invalidateKeys: [broadcastsQueryKeys.all(organizationId)],
    successMessage: (saved, { intent }) => {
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
