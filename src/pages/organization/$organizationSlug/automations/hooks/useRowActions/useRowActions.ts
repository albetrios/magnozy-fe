import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { notifyError } from '@/shared/errors/errorHandler.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  ANSWER_MISSED_DAYS,
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
} from '../../automations.constants.ts';
import { canAnswerMissedComments, toggleActionOf } from '../../automations.model.ts';
import {
  getAutomationKeywords,
  getOpenAutomationBackfill,
  startAutomationBackfill,
} from '../../shared/automation-api.ts';
import type { AutomationRow as Row } from '../../shared/automation-contracts.ts';
import {
  backfillRefusalOf,
  type ReadinessProblem,
} from '../../shared/automation-errors.ts';
import { useAutomationStatusActions } from '../../shared/hooks/useAutomationStatusActions/index.ts';
import { TRIGGER_META } from '../../shared/trigger-catalog.ts';

/** The confirm a row action is waiting on. */
export type PendingAction =
  | { kind: 'goLive' | 'resume' | 'pause' | 'delete' | 'answerMissed'; row: Row }
  | { kind: 'notReady'; row: Row; problems: ReadinessProblem[] };

/** What the caller may do with automation rows: create, write and delete. */
export interface RowActionsAccess {
  canCreate: boolean;
  canWrite: boolean;
  canDelete: boolean;
}

/**
 * Options for `useRowActions`: the caller's access, whether a go-live would be the
 * account's first, and how to open a row.
 */
export interface RowActionsOptions extends RowActionsAccess {
  /** No automation of the account has ever been live — the go-live toast celebrates. */
  isFirstLive: boolean;
  /** Opens the builder; `copy` marks a fresh duplicate ("Keep this copy?" on an untouched close). */
  openRow: (row: Pick<Row, 'id'>, options?: { copy?: boolean }) => void;
}

/** Pure: a draft whose way to start reads keywords, and that does not answer anything. */
export function needsKeywordCheck(
  row: Pick<Row, 'status' | 'triggerType' | 'answersAnything'>,
) {
  return (
    row.status === 'draft' &&
    TRIGGER_META[row.triggerType].hasKeywords &&
    !row.answersAnything
  );
}

/** Pure: whether a write is allowed; a viewer's attempt gets the viewer toast instead. */
export function allowWrite(allowed: boolean, onDenied: () => void): boolean {
  if (!allowed) onDenied();
  return allowed;
}

/**
 * Pure: the toast for a refused "Answer missed comments" — magnozy-be's reason in the list's
 * words, or `null` for an error the shared handler words.
 */
export function answerMissedRefusalKey(error: unknown): string | null {
  const refusal = backfillRefusalOf(error);
  return refusal ? KEYS.toast.backfillRefused(refusal) : null;
}

/**
 * The list's row actions and the confirm each waits on: the toggle (go live / resume / pause
 * with "keep follow-ups"), delete, duplicate (opens the copy), "can't go live yet" naming
 * what magnozy-be says is missing, and "Answer missed comments" (a past-comments read of
 * 1–7 days on a live comment or ad-comment automation).
 */
export function useRowActions({ isFirstLive, openRow, ...access }: RowActionsOptions) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const actions = useAutomationStatusActions();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [keepFollowUps, setKeepFollowUps] = useState(true);
  const [answerMissedDays, setAnswerMissedDays] = useState<number>(
    ANSWER_MISSED_DAYS.default,
  );
  /** What the confirm opens next once it closes (a go-live magnozy-be refused). */
  const nextPending = useRef<PendingAction | null>(null);
  const denied = () => notify.info(t(KEYS.toast.viewer));

  const askToggle = async (row: Row) => {
    if (!allowWrite(access.canWrite, denied)) return;
    setKeepFollowUps(true);
    const kind = toggleActionOf(row);
    // magnozy-be accepts a keyword-less draft's go-live; the screen refuses it first and
    // names what is missing ("can't go live yet", automations.md › Go live (Draft)).
    if (kind === 'goLive' && needsKeywordCheck(row)) {
      const words = await getAutomationKeywords(row.id).catch(() => null);
      if (words?.length === 0) {
        setPending({
          kind: 'notReady',
          row,
          problems: [{ field: 'keywords', message: t(KEYS.confirm.notReady.noKeywords) }],
        });
        return;
      }
    }
    setPending({ kind, row });
  };

  const askDelete = (row: Row) => {
    if (allowWrite(access.canDelete, denied)) setPending({ kind: 'delete', row });
  };

  const askAnswerMissed = async (row: Row) => {
    if (!(canAnswerMissedComments(row) && allowWrite(access.canWrite, denied))) return;
    // The list rows do not carry `open_backfill`: a read already queued or reading (the one
    // magnozy-be queues on go-live included) is said here rather than refused after confirm.
    const open = await getOpenAutomationBackfill(row.id).catch(() => null);
    if (open) {
      notify.info(t(KEYS.toast.backfillRefused('automation_backfill_in_progress')));
      return;
    }
    setAnswerMissedDays(ANSWER_MISSED_DAYS.default);
    setPending({ kind: 'answerMissed', row });
  };

  const answerMissed = async (row: Row) => {
    try {
      await startAutomationBackfill(row.id, answerMissedDays, crypto.randomUUID());
    } catch (error) {
      const key = answerMissedRefusalKey(error);
      if (key) notify.error(t(key));
      else notifyError(error);
      return;
    }
    notify.success(t(KEYS.toast.backfillStarted));
  };

  const duplicate = (row: Row) => {
    if (!allowWrite(access.canCreate, denied)) return;
    void actions.duplicate(row).then((copyId) => {
      if (copyId) openRow({ id: copyId }, { copy: true });
    });
  };

  const confirm = async () => {
    if (!pending) return;
    const { row } = pending;
    switch (pending.kind) {
      case 'delete':
        await actions.remove(row);
        return;
      case 'pause':
        await actions.pause(row, keepFollowUps ? 'keep' : 'cancel');
        return;
      case 'notReady':
        openRow(row);
        return;
      case 'answerMissed':
        await answerMissed(row);
        return;
      default: {
        const outcome = await actions.goLive(row, {
          resume: pending.kind === 'resume',
          first: isFirstLive,
        });
        if (outcome.kind === 'notReady') {
          // The confirm closes after this resolves; the close then opens "can't go live yet"
          // naming what is missing (setting it here would be cleared by that close).
          nextPending.current = { kind: 'notReady', row, problems: outcome.problems };
        }
      }
    }
  };

  return {
    pending,
    keepFollowUps,
    setKeepFollowUps,
    answerMissedDays,
    setAnswerMissedDays,
    close: () => {
      setPending(nextPending.current);
      nextPending.current = null;
    },
    confirm,
    askToggle,
    askDelete,
    askAnswerMissed,
    duplicate,
  };
}
