import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import type { FieldPath, UseFormSetError } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { mapApiError, notifyError } from '@/shared/errors/errorHandler.ts';
import {
  apiErrorReasonOf,
  isHttpError,
  isRecordChanged,
} from '@/shared/errors/HttpError.ts';
import { mapValidationErrors } from '@/shared/errors/map-validation-errors.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { automationKeys } from '../../../../shared/automation-api.ts';
import { notifyWarnings } from '../../../../shared/automation-warnings.ts';
import {
  createAutomation,
  getAutomation,
  type SavedAutomation,
  updateAutomation,
} from '../../edit.api.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type {
  AutomationDetail,
  AutomationWriteBody,
  BuilderValues,
} from '../../edit.contracts.ts';
import { toWriteBody } from '../../edit.mapping.ts';
import { type BuilderStep, railSteps } from '../../edit.rail.ts';

/**
 * Pure: whether a write got no HTTP answer at all — the connection dropped or the request timed
 * out after the fetch client's own retries (its status 0). The server may have saved it anyway.
 */
export function gotNoAnswer(error: unknown): boolean {
  return isHttpError(error) && error.status === 0;
}

/**
 * Pure: whether the server is still running an earlier request sent with the same idempotency key
 * (`409`, code `conflict_in_flight`): that request has not answered yet and may still land.
 */
export function isStillInFlight(error: unknown): boolean {
  if (!isHttpError(error) || error.status !== 409) return false;
  const body = error.data as { error?: { code?: unknown } } | null | undefined;
  return body?.error?.code === 'conflict_in_flight';
}

/**
 * Whose save a `409 record_changed` met: this tab's own save whose answer was lost, the same
 * person's save in another tab or device, or someone else's.
 */
export type ConflictKind = 'ownLostSave' | 'ownElsewhere' | 'someoneElse';

/**
 * Pure: whose save the newer version is. It is this tab's own lost save only when the signed-in
 * person saved it last **and** the newer version holds exactly what this tab's unanswered save
 * sent from the version it still holds ({@link holdsUnansweredSave}); the same person otherwise
 * saved it elsewhere (or the save never landed), which overwrites nothing.
 */
export function conflictKindOf({
  updatedByUserId,
  signedInUserId,
  hadUnansweredSave,
}: {
  updatedByUserId: string | null;
  signedInUserId: string | null;
  hadUnansweredSave: boolean;
}): ConflictKind {
  if (signedInUserId === null || updatedByUserId !== signedInUserId) return 'someoneElse';
  return hadUnansweredSave ? 'ownLostSave' : 'ownElsewhere';
}

/** One save this tab sent that got no answer: the version it was sent from and its values. */
interface UnansweredSave {
  updatedAt: string;
  values: BuilderValues;
}

/**
 * The saves this tab sent that got no answer, by automation id. Module scope, so it is one per
 * browser tab and outlives one opening of the builder; the automation's next successful save
 * clears it.
 */
const unansweredSaves = new Map<string, UnansweredSave>();

/**
 * Pure: whether `fresh` holds exactly what an unanswered save sent — both write bodies built
 * against `fresh`'s own steps, so generated message ids and the kept versions compare equal. A
 * save that never reached the server (offline, a refresh with no answer) leaves `fresh` different
 * and is not taken for this tab's own.
 */
export function holdsUnansweredSave({
  sent,
  fresh,
}: {
  sent: BuilderValues;
  fresh: AutomationDetail;
}): boolean {
  return (
    JSON.stringify(toWriteBody(sent, fresh.steps, fresh.values)) ===
    JSON.stringify(toWriteBody(fresh.values, fresh.steps, fresh.values))
  );
}

/**
 * The fields that show the server's message under them, by the rail step that holds them: a
 * registered input whose wire name `mapValidationErrors` maps onto it as it is (`body.ref_code`
 * → `refCode`, the link name).
 */
const FIELD_ERROR_STEPS: readonly {
  field: FieldPath<BuilderValues>;
  step: BuilderStep;
}[] = [{ field: 'refCode', step: 'refCode' }];

/**
 * The refusals that are about one field, by `error.reason`: another automation of the account
 * holds the link name (`409 automation_ref_code_exists`, its message naming that automation).
 */
const FIELD_OF_REASON: ReadonlyMap<string, FieldPath<BuilderValues>> = new Map([
  ['automation_ref_code_exists', 'refCode'],
]);

/**
 * Sets a refused save's field errors under the fields the builder shows for `values`' trigger
 * — a validation answer through the one `mapValidationErrors` (#42, D12), a refusal about one
 * field (`FIELD_OF_REASON`) with the server's message — and returns the first such field, or
 * `null` when none is shown, so the caller toasts the error instead.
 *
 * @remarks
 * A field the builder does not show takes no error: unseen, it would tell the person nothing,
 * and an error on a field with no input would hold every later Save. Focus is the caller's: a
 * Save focuses the field at once, go-live's quiet save once its confirm has closed.
 */
export function showFieldErrors({
  error,
  values,
  setError,
}: {
  error: unknown;
  values: BuilderValues;
  setError: UseFormSetError<BuilderValues>;
}): FieldPath<BuilderValues> | null {
  const steps = railSteps(values.triggerType);
  /** The builder's field by that name when its section is on the rail, else `null`. */
  const shownField = (name: string | undefined) =>
    FIELD_ERROR_STEPS.find((entry) => entry.field === name && steps.includes(entry.step))
      ?.field ?? null;
  let first: FieldPath<BuilderValues> | null = null;
  mapValidationErrors<BuilderValues>(error, (name, fieldError) => {
    const field = shownField(name);
    if (field === null) return;
    setError(field, fieldError);
    first ??= field;
  });
  if (first !== null) return first;
  const reasonField = shownField(FIELD_OF_REASON.get(apiErrorReasonOf(error) ?? ''));
  if (reasonField !== null) {
    setError(reasonField, { type: 'server', message: mapApiError(error) });
  }
  return reasonField;
}

/** Pure: the toast after a save, by the automation's status. */
export function savedToastKey(status: AutomationDetail['status']): string {
  if (status === 'live') return KEYS.toast.savedLive;
  return status === 'paused' ? KEYS.toast.savedPaused : KEYS.toast.savedDraft;
}

/**
 * Options for `useBuilderSave`: the saved automation (or `null` for a fresh draft), the
 * account and what happens after a save.
 */
export interface BuilderSaveOptions {
  /** The saved automation; `null` for a fresh draft not saved yet. */
  detail: AutomationDetail | null;
  channelAccountId: string | null;
  /**
   * After a save: the form resets to what was saved; a save from a fresh draft (`created`: the
   * page has not opened a saved automation yet) moves to its id — except a quiet save (before
   * going live), which stays put.
   */
  onSaved: (detail: AutomationDetail, created: boolean, quiet: boolean) => void;
  /** The form's `setError`: a refused save's field errors go under their fields. */
  setFieldError: UseFormSetError<BuilderValues>;
  /** Focus the first field a Save refused, at once. */
  focusField: (name: FieldPath<BuilderValues>) => void;
  /** The first field go-live's quiet save refused: focused once its confirm has closed. */
  focusFieldAfterConfirm: (name: FieldPath<BuilderValues>) => void;
}

/**
 * The builder's Save (L26). A fresh draft's first Save creates it (`POST`, one idempotency key
 * per draft, so a retried click never makes two); every later Save — the ones made before the
 * page opens the saved draft included — `PATCH`es it with `expected_updated_at`, never a second
 * create with the first one's key (#38). A first create that got no answer may still have made
 * the draft: the next Save sends that exact body again under its key (the server replays the
 * draft, or makes it), then updates it to the current values. A name is needed to save.
 *
 * @remarks
 * A `409 record_changed` re-reads the automation and says whose save is newer (#15): this tab's
 * own save whose answer was lost (it got no answer from the version the tab holds, the
 * signed-in person saved last, and the fresh version holds exactly what it sent) is saved over
 * once with the fresh `updated_at`, so the person
 * sees their save go through; the same person's save elsewhere says so; anyone else's keeps the
 * conflict toast. Never more than one automatic re-save per Save, and nobody else's work, nor
 * the person's other tab, is overwritten.
 */
export function useBuilderSave({
  detail,
  channelAccountId,
  onSaved,
  setFieldError,
  focusField,
  focusFieldAfterConfirm,
}: BuilderSaveOptions) {
  const { t } = useTranslation(BUILDER_NS);
  const queryClient = useQueryClient();
  const draftKey = useRef(crypto.randomUUID());
  // The draft this sheet's first Save created, as last saved: `detail` stays `null` until the
  // page opens the saved draft, and a Save before that updates it (D11, #38).
  const createdRef = useRef<AutomationDetail | null>(null);
  // The exact body of a create that got no answer, or that the server still runs: the key may
  // already hold it, so it is the only body that key is sent with again — any other answers
  // `422 idempotency_key_reuse`.
  const lostCreateRef = useRef<AutomationWriteBody | null>(null);
  const [saving, setSaving] = useState(false);

  /** `POST` the draft with its key; a body that got no answer is remembered as sent. */
  const create = async (body: AutomationWriteBody) => {
    try {
      const created = await createAutomation(
        channelAccountId ?? '',
        body,
        draftKey.current,
      );
      lostCreateRef.current = null;
      return created;
    } catch (error) {
      // Any answer frees the key (magnozy-be keeps only a success under it), except "still in
      // flight": the first create still runs under the key, so its body is the one to send again,
      // as after no answer at all.
      lostCreateRef.current = gotNoAnswer(error) || isStillInFlight(error) ? body : null;
      throw error;
    }
  };

  /**
   * Create the draft — a lost create first sent again as it was, then updated to `values` — or
   * update `base` from the version it holds.
   */
  const write = async (
    values: BuilderValues,
    base: AutomationDetail | null,
  ): Promise<SavedAutomation> => {
    if (base) {
      return updateAutomation(
        base.id,
        toWriteBody(values, base.steps, base.values),
        base.updatedAt,
      );
    }
    const lost = lostCreateRef.current;
    if (lost === null) {
      // A draft answers nobody yet: magnozy-be warns of nothing on a create.
      return { detail: await create(toWriteBody(values, {})), warnings: [] };
    }
    const created = await create(lost);
    createdRef.current = created;
    return updateAutomation(
      created.id,
      toWriteBody(values, created.steps, created.values),
      created.updatedAt,
    );
  };

  /**
   * A landed write. What magnozy-be warns about follows the toast (AU-T1); after a quiet save the
   * go-live answers with it, so it is not said twice.
   */
  const finish = ({ detail: saved, warnings }: SavedAutomation, quiet: boolean) => {
    unansweredSaves.delete(saved.id);
    if (detail === null) createdRef.current = saved;
    queryClient.setQueryData(automationKeys.one(saved.id), saved);
    // The health problems too: an edited text may have ended a stop (#25).
    for (const read of ['list', 'problems'])
      void queryClient.invalidateQueries({ queryKey: [...automationKeys.all, read] });
    if (!quiet) {
      notify.success(t(savedToastKey(saved.status)));
      notifyWarnings(warnings);
    }
    onSaved(saved, detail === null, quiet);
    return saved;
  };

  /**
   * A failed write: remembered (with what it sent) when it got no answer, then told — the
   * server's field errors under their fields, the toast when none is shown.
   */
  const report = (
    error: unknown,
    base: AutomationDetail | null,
    values: BuilderValues,
    quiet: boolean,
  ) => {
    if (base && gotNoAnswer(error)) {
      unansweredSaves.set(base.id, { updatedAt: base.updatedAt, values });
    }
    if (isRecordChanged(error)) {
      notify.error(t(KEYS.toast.conflict));
      return;
    }
    const field = showFieldErrors({ error, values, setError: setFieldError });
    if (field === null) notifyError(error);
    else (quiet ? focusFieldAfterConfirm : focusField)(field);
  };

  /**
   * A `409 record_changed` on `base`: read the automation again and act on whose save it was.
   * The one automatic re-save goes through `report` on failure, never back here.
   */
  const resolveConflict = async (
    values: BuilderValues,
    base: AutomationDetail,
    quiet: boolean,
  ): Promise<AutomationDetail | null> => {
    let fresh: AutomationDetail;
    try {
      fresh = await getAutomation(base.id);
    } catch {
      notify.error(t(KEYS.toast.conflict));
      return null;
    }
    const lost = unansweredSaves.get(base.id);
    const kind = conflictKindOf({
      updatedByUserId: fresh.updatedByUserId,
      signedInUserId: useAuthStore.getState().user?.id ?? null,
      hadUnansweredSave:
        lost?.updatedAt === base.updatedAt &&
        holdsUnansweredSave({ sent: lost.values, fresh }),
    });
    if (kind !== 'ownLostSave') {
      notify.error(
        t(kind === 'ownElsewhere' ? KEYS.toast.conflictOwn : KEYS.toast.conflict),
      );
      return null;
    }
    queryClient.setQueryData(automationKeys.one(fresh.id), fresh);
    try {
      return finish(await write(values, fresh), quiet);
    } catch (error) {
      report(error, fresh, values, quiet);
      return null;
    }
  };

  const save = async (
    values: BuilderValues,
    { quiet = false }: { quiet?: boolean } = {},
  ): Promise<AutomationDetail | null> => {
    if (!values.name.trim()) {
      notify.error(t(KEYS.toast.needName));
      return null;
    }
    if (saving) return null;
    setSaving(true);
    const base = detail ?? createdRef.current;
    try {
      return finish(await write(values, base), quiet);
    } catch (error) {
      if (base && isRecordChanged(error)) {
        return await resolveConflict(values, base, quiet);
      }
      report(error, base, values, quiet);
      return null;
    } finally {
      setSaving(false);
    }
  };

  return { save, saving };
}
