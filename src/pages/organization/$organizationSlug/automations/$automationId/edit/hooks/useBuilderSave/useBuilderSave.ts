import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { notifyError } from '@/shared/errors/errorHandler.ts';
import { isHttpError } from '@/shared/errors/HttpError.ts';
import { notify } from '@/shared/notify/index.ts';

import { automationKeys } from '../../../../shared/automation-api.ts';
import { createAutomation, updateAutomation } from '../../edit.api.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { AutomationDetail, BuilderValues } from '../../edit.contracts.ts';
import { toWriteBody } from '../../edit.mapping.ts';

/** Pure: whether a write failed because someone else saved first (`409 record_changed`). */
export function isRecordChanged(error: unknown): boolean {
  if (!isHttpError(error) || error.status !== 409) return false;
  const body = error.data as { error?: { reason?: unknown } } | undefined;
  return body?.error?.reason === 'record_changed';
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
   * After a save: the form resets to what was saved; a first save moves to the new id — except
   * a quiet save (before going live), which stays put.
   */
  onSaved: (detail: AutomationDetail, created: boolean, quiet: boolean) => void;
}

/**
 * The builder's Save (L26). A fresh draft's first Save creates it (`POST`, one idempotency key
 * per draft, so a retried click never makes two); later Saves `PATCH` with
 * `expected_updated_at`. A name is needed to save; someone else's newer save answers the
 * conflict toast.
 */
export function useBuilderSave({
  detail,
  channelAccountId,
  onSaved,
}: BuilderSaveOptions) {
  const { t } = useTranslation(BUILDER_NS);
  const queryClient = useQueryClient();
  const draftKey = useRef(crypto.randomUUID());
  const [saving, setSaving] = useState(false);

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
    try {
      const body = toWriteBody(values, detail?.steps ?? {});
      const saved = detail
        ? await updateAutomation(detail.id, body, detail.updatedAt)
        : await createAutomation(channelAccountId ?? '', body, draftKey.current);
      queryClient.setQueryData(automationKeys.one(saved.id), saved);
      void queryClient.invalidateQueries({ queryKey: [...automationKeys.all, 'list'] });
      if (!quiet) notify.success(t(savedToastKey(saved.status)));
      onSaved(saved, detail === null, quiet);
      return saved;
    } catch (error) {
      if (isRecordChanged(error)) notify.error(t(KEYS.toast.conflict));
      else notifyError(error);
      return null;
    } finally {
      setSaving(false);
    }
  };

  return { save, saving };
}
