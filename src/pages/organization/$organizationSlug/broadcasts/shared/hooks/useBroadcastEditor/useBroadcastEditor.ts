import { useQueries, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import { viewerTimeZone } from '@/lib/i18n/viewer-time-zone.ts';
import {
  apiErrorReasonOf,
  isClientRefusal,
  isNotFound,
  isRecordChanged,
  isStillInFlight,
} from '@/shared/errors/HttpError.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';
import { useOrganizationId } from '@/shared/store/useOrganizationStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { draftOf, type EditorValues, sendPlanOf } from '../../broadcast-editor-model.ts';
import { hasStarted, isOnSchedule } from '../../broadcast-status.ts';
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

/** magnozy-be's reason when a broadcast to delete is on its way. */
const STILL_ACTIVE = 'broadcast_active';

/** magnozy-be's reason when the draft being saved is no draft any more. */
const NOT_A_DRAFT = 'broadcast_not_draft';

/** What a save says when it kept the change beside a draft someone else took over. */
function keptBeside(taken: Broadcast, saved: Broadcast): EditorSaved {
  if (hasStarted(taken.status)) return { outcome: 'started', saved, started: taken };
  if (taken.status === 'draft') return { outcome: 'draft', saved };
  return { outcome: taken.status === 'cancelled' ? 'cancelled' : 'scheduled', saved };
}

/** Whether the broadcast is no longer on the schedule for another reason: cancelled or deleted. */
const isAlreadyOff = (error: unknown) =>
  isNotFound(error) || apiErrorReasonOf(error) === 'transition_not_allowed';

/**
 * What a save did, with the row it saved: kept it as a draft, sent it, or kept it as a draft and
 * sent nothing because the broadcast it was to replace had `started` (whose numbers say how many
 * people already got it), was `cancelled`, replaced or deleted by someone else, or was a draft
 * someone else `scheduled`.
 */
export type EditorSaved =
  | { outcome: 'draft' | 'sent' | 'cancelled' | 'scheduled'; saved: Broadcast }
  | { outcome: 'started'; saved: Broadcast; started: Broadcast };

/** One send of a saved draft, kept while nobody knows whether it went out. */
interface SendRequest {
  id: string;
  body: Parameters<typeof api.sendBroadcast>[1];
  key: string;
  /** The draft as it was saved. */
  saved: Broadcast;
  /** What the editor held ({@link wordsOf}). */
  words: string;
}

/** The values as text, to tell whether they changed; a picked file counts by its own `blob:` url. */
const wordsOf = (values: EditorValues) => JSON.stringify(values);

/** Whether a failed send may have gone out all the same, so the next press settles it first. */
const mayHaveGoneOut = (error: unknown) =>
  !isClientRefusal(error) || isStillInFlight(error) || isAlreadyOff(error);

/** Whether the broadcast went out as this send asked, and not as someone else sent the draft. */
function isSendOf({ body }: SendRequest, now: Broadcast): boolean {
  if (!isOnSchedule(now.status) && !hasStarted(now.status)) return false;
  if (body.mode !== now.mode) return false;
  if (body.mode !== 'scheduled') return true;
  return Date.parse(body.scheduled_at) === Date.parse(now.scheduled_at ?? '');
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
 * the page last read it; what the editor opened with decides what an edit replaces. One that was
 * cancelled, replaced or deleted meanwhile is treated the same: someone else may have sent their
 * own copy of it, so the change stays a draft and is only sent from there, on purpose. So does the
 * change to a draft someone else scheduled, sent or cancelled meanwhile: theirs is left alone.
 *
 * A send whose answer was lost is settled by the next press, whatever it is, before anything is
 * saved: the same words sent again repeat the same request (magnozy-be answers what it answered
 * first); anything else reads the broadcast. If it went out, the press is an edit of that broadcast,
 * so no typed word is lost and nothing goes out twice. If it did not, the change goes to a new draft
 * and the old one is taken away, because that send may still be running.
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
  const uploaded = useRef(new Map<File, string>());
  /** The send that may have gone out: its answer was lost, the server failed, or it still runs. */
  const unanswered = useRef<SendRequest | null>(null);
  const [isUnanswered, setIsUnanswered] = useState(false);
  const remember = (request: SendRequest | null) => {
    unanswered.current = request;
    setIsUnanswered(request !== null);
  };
  const taken = useRef<Broadcast | null>(null);
  /** The draft of a send that may still be running: replaced by a new one, then taken away. */
  const stale = useRef<SendRequest | null>(null);
  /**
   * What the editor edits once that is no longer `original`: its own send found to have gone out,
   * or `null` after the draft it opened was taken away.
   */
  const [landed, setLanded] = useState<Broadcast | null | undefined>(undefined);

  /** The scheduled broadcast this edit still has to take off the schedule, or `null`. */
  const toReplace = (): string | null => {
    const openedWith = opened.current;
    return openedWith && openedWith.status !== 'draft' ? openedWith.id : null;
  };

  /**
   * The draft this editor saves over, once someone else scheduled, sent or cancelled it. From then
   * on the editor only keeps drafts: remembered, so a failed try changes nothing.
   */
  const takenDraft = () => {
    if (original && original.status !== 'draft' && base.current?.id === original.id) {
      taken.current = original;
      base.current = null;
    }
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
        if (isRecordChanged(error) || apiErrorReasonOf(error) === NOT_A_DRAFT) {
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
    // It was still a draft, so the earlier send did not go out.
    remember(null);
    return saved;
  };

  /** The broadcast an edit had to leave alone, when that is why it was refused; else `null`. */
  const startedOf = async (
    error: unknown,
    replaced: string,
  ): Promise<Broadcast | null> => {
    if (apiErrorReasonOf(error) !== ALREADY_STARTED) return null;
    // Its numbers are a courtesy: the change is saved whether or not they can be read.
    return api.getBroadcast(replaced).catch(() => opened.current);
  };

  /** A refused send or cancel says the broadcasts on screen are not what they were: read them again. */
  const readAgain = () => {
    void queryClient.invalidateQueries({
      queryKey: broadcastsQueryKeys.all(organizationId),
    });
  };

  /** The broadcast of a send with no answer, as it is now; one deleted since reads as cancelled. */
  const readSent = (request: SendRequest): Promise<Broadcast> =>
    api.getBroadcast(request.id).catch((error: unknown) => {
      if (isNotFound(error)) return { ...request.saved, status: 'cancelled' as const };
      throw error;
    });

  /**
   * That broadcast is no draft any more: this editor's own send went out, and is what it edits from
   * now on, or someone else took the draft.
   */
  const leaveBehind = (request: SendRequest, now: Broadcast) => {
    if (isSendOf(request, now)) {
      opened.current = now;
      setLanded(now);
    } else {
      taken.current = now;
    }
  };

  /**
   * Takes away the draft of a send that may still be running, so that one finds nothing to send.
   * magnozy-be deletes a draft under its lock and refuses one that just went out: then that one
   * stands, for the change to replace.
   */
  const discardStale = async (): Promise<void> => {
    const request = stale.current;
    if (request === null) return;
    let now = await readSent(request);
    if (now.status === 'draft') {
      const isDeleted = await api.deleteBroadcast(request.id).then(
        () => true,
        (error: unknown) => {
          if (isNotFound(error)) return true;
          if (apiErrorReasonOf(error) === STILL_ACTIVE) return false;
          throw error;
        },
      );
      if (isDeleted && request.id === original?.id) setLanded(null);
      now = isDeleted ? { ...now, status: 'cancelled' } : await readSent(request);
    }
    stale.current = null;
    if (now.status !== 'cancelled') leaveBehind(request, now);
  };

  /**
   * magnozy-be refuses a send alike for two reasons: this draft went out already, or the broadcast
   * it replaces is off the schedule. `null` when it is neither: the next press keeps the change.
   */
  const outcomeOfRefused = async (request: SendRequest): Promise<EditorSaved | null> => {
    const now = await readSent(request);
    if (now.status === 'draft') {
      const isReplacing = request.body.replaces_broadcast_id !== undefined;
      return isReplacing ? { outcome: 'cancelled', saved: request.saved } : null;
    }
    remember(null);
    base.current = null;
    leaveBehind(request, now);
    return isSendOf(request, now) ? { outcome: 'sent', saved: now } : null;
  };

  /** Send the saved draft; one that takes the place of a broadcast does both in this request. */
  const send = async (request: SendRequest): Promise<EditorSaved> => {
    const { id, body, key, saved } = request;
    try {
      const sent = await api.sendBroadcast(id, body, key);
      remember(null);
      return { outcome: 'sent', saved: sent };
    } catch (error) {
      readAgain();
      if (mayHaveGoneOut(error)) remember(request);
      const replaced = body.replaces_broadcast_id;
      const started = replaced === undefined ? null : await startedOf(error, replaced);
      if (started) return { outcome: 'started', saved, started };
      if (!isAlreadyOff(error)) throw error;
      const outcome = await outcomeOfRefused(request).catch(() => null);
      if (outcome === null) throw error;
      return outcome;
    }
  };

  /** Save draft: the change is saved, so the broadcast it came from leaves the schedule. */
  const takeOffSchedule = async (
    replaced: string,
    saved: Broadcast,
    key: string,
  ): Promise<EditorSaved> => {
    try {
      await api.cancelBroadcast(replaced, key, { onlyIfNotStarted: true });
      return { outcome: 'draft', saved };
    } catch (error) {
      readAgain();
      const started = await startedOf(error, replaced);
      if (started) return { outcome: 'started', saved, started };
      if (isAlreadyOff(error)) return { outcome: 'cancelled', saved };
      throw error;
    }
  };

  /**
   * Settles the send nobody knows about: asked again with the same words, its outcome. With other
   * words, or Save draft, one that went out is what this editor edits from now on; `null`.
   */
  const settle = async ({ values, intent }: EditorSave): Promise<EditorSaved | null> => {
    const request = unanswered.current;
    if (request === null) return null;
    if (intent === 'send' && request.words === wordsOf(values)) return send(request);
    const now = await readSent(request);
    if (now.status !== 'draft') {
      remember(null);
      leaveBehind(request, now);
    } else if (now.updated_at === request.saved.updated_at) {
      // It may still be running, and must not send what is saved now: that goes to a new draft.
      stale.current = request;
    } else {
      // Someone else saved it since: theirs stays, and the change goes beside it.
      taken.current = now;
    }
    base.current = null;
    return null;
  };

  const mutation = useAppMutation({
    mutationFn: async (save: EditorSave, action): Promise<EditorSaved> => {
      const { values, intent } = save;
      const settled = await settle(save);
      if (settled) return settled;
      takenDraft();
      const saved = await saveDraft(values, action.idempotencyKey);
      await discardStale();
      if (taken.current) return keptBeside(taken.current, saved);
      const replaced = toReplace();
      // The page re-reads the broadcast it opened, not one this editor sent since.
      const current = opened.current?.id === original?.id ? original : opened.current;
      if (replaced !== null && current && hasStarted(current.status)) {
        return { outcome: 'started', saved, started: current };
      }
      if (replaced !== null && current?.status === 'cancelled') {
        return { outcome: 'cancelled', saved };
      }
      if (intent === 'send') {
        return send({
          id: saved.id,
          body: {
            ...sendPlanOf(values, timeZone),
            ...(replaced === null ? {} : { replaces_broadcast_id: replaced }),
          },
          key: `${action.idempotencyKey}-send`,
          saved,
          words: wordsOf(values),
        });
      }
      if (replaced === null) return { outcome: 'draft', saved };
      return takeOffSchedule(replaced, saved, `${action.idempotencyKey}-cancel`);
    },
    invalidateKeys: [broadcastsQueryKeys.all(organizationId)],
    successMessage: (result) => {
      if (result.outcome === 'started') {
        return startedKeptMessage(result.started, formatNumber);
      }
      if (result.outcome === 'cancelled') {
        return t(BROADCASTS_KEYS.editor.toast.cancelledKept);
      }
      if (result.outcome === 'scheduled') {
        return t(BROADCASTS_KEYS.editor.toast.scheduledKept);
      }
      const { name, status } = result.saved;
      if (result.outcome === 'draft') {
        return t(BROADCASTS_KEYS.editor.toast.saved, { name });
      }
      if (hasStarted(status)) return t(BROADCASTS_KEYS.editor.toast.sending, { name });
      return t(BROADCASTS_KEYS.editor.toast.scheduled, { name });
    },
  });
  /** `isUnanswered`: nobody knows yet whether the last send went out; `landed`: what is edited instead. */
  return { ...mutation, isUnanswered, landed };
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
