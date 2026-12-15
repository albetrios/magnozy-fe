import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { notify } from '@/shared/notify/index.ts';

import { AUTOMATIONS_KEYS as KEYS, AUTOMATIONS_NS } from '../../automations.constants.ts';
import { toggleActionOf } from '../../automations.model.ts';
import { getAutomationKeywords } from '../../shared/automation-api.ts';
import type { AutomationRow as Row } from '../../shared/automation-contracts.ts';
import type { ReadinessProblem } from '../../shared/automation-errors.ts';
import { useAutomationStatusActions } from '../../shared/hooks/useAutomationStatusActions/index.ts';
import { TRIGGER_META } from '../../shared/trigger-catalog.ts';

/** The confirm a row action is waiting on. */
export type PendingAction =
  | { kind: 'goLive' | 'resume' | 'pause' | 'delete'; row: Row }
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
 * The list's row actions and the confirm each waits on: the toggle (go live / resume / pause
 * with "keep follow-ups"), delete, duplicate (opens the copy), and "can't go live yet" naming
 * what magnozy-be says is missing.
 */
export function useRowActions({ isFirstLive, openRow, ...access }: RowActionsOptions) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const actions = useAutomationStatusActions();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [keepFollowUps, setKeepFollowUps] = useState(true);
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
    close: () => {
      setPending(nextPending.current);
      nextPending.current = null;
    },
    confirm,
    askToggle,
    askDelete,
    duplicate,
  };
}
