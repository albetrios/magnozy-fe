import { useCallback, useEffect, useRef, useState } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import {
  notify,
  notifyDeferredCommit,
  UNDO_TOAST_DURATION_MS,
} from '@/shared/notify/index.ts';
import type { DeferredCommit } from '@/shared/notify/notify-deferred.ts';

import { AUDIENCE_KEYS, AUDIENCE_NS } from '../../../audience.constants.ts';

/** One scheduled deletion. */
export interface DeletionInput {
  /** The contacts it erases — hidden from the table while the window is open. */
  ids: readonly string[];
  pendingMessage: string;
  committedMessage: string;
  /** The erase itself; it runs only once the Undo window has closed. */
  commit: () => Promise<unknown>;
}

/** One bulk deletion magnozy-be holds for its own grace window (B17). */
export interface UndoableDeletionInput {
  /** The contacts it erases — hidden from the table unless it fails or is undone. */
  ids: readonly string[];
  /** The toast with Undo once magnozy-be has taken the delete. */
  startedMessage: string;
  /** Starts the delete; resolves with the deletion's id. */
  start: () => Promise<{ id: string }>;
  /** Undoes it inside the grace window. */
  restore: (deletionId: string) => Promise<unknown>;
}

/**
 * D34: magnozy-be cannot undo a contact delete, so the DELETE waits out the
 * 7,000ms Undo toast (`UNDO_TOAST_DURATION_MS`). The rows leave the table at
 * once and come back on Undo or a failed erase. The page owns the timers: it
 * outlives the contact drawer, and leaving the page cancels what is still
 * waiting (a delete never lands from a surface that is gone).
 */
export function useDeferredDeletion() {
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const pending = useRef(new Map<string, DeferredCommit>());

  const show = useCallback((ids: readonly string[]) => {
    setHidden((current) => {
      const next = new Set(current);
      for (const id of ids) next.delete(id);
      return next;
    });
  }, []);

  useEffect(() => {
    const scheduled = pending.current;
    return () => {
      let cancelled = false;
      for (const commit of scheduled.values()) cancelled = commit.cancel() || cancelled;
      scheduled.clear();
      if (cancelled) notify.info(i18n.t(AUDIENCE_KEYS.toast.undone, { ns: AUDIENCE_NS }));
    };
  }, []);

  const schedule = useCallback(
    (input: DeletionInput) => {
      const key = input.ids.join(',');
      pending.current.get(key)?.cancel();
      setHidden((current) => new Set([...current, ...input.ids]));
      const handle = notifyDeferredCommit({
        pendingMessage: input.pendingMessage,
        committedMessage: input.committedMessage,
        delayMs: UNDO_TOAST_DURATION_MS,
        toastId: `audience-delete-${key}`,
        onCommit: async () => {
          await input.commit();
          pending.current.delete(key);
        },
        onCancel: () => {
          pending.current.delete(key);
          show(input.ids);
        },
        onCommitError: () => {
          pending.current.delete(key);
          show(input.ids);
        },
      });
      pending.current.set(key, handle);
    },
    [show],
  );

  /**
   * B17: a bulk delete starts at once — magnozy-be erases nothing for 10
   * seconds — and the Undo toast restores it inside that window. A restore
   * that comes too late raises the mutation's own error toast and the rows
   * stay gone.
   */
  const startUndoable = useCallback(
    async (input: UndoableDeletionInput) => {
      setHidden((current) => new Set([...current, ...input.ids]));
      let started: { id: string };
      try {
        started = await input.start();
      } catch {
        // The mutation raised its own error toast.
        show(input.ids);
        return;
      }
      notify.undo(input.startedMessage, {
        id: `audience-delete-${started.id}`,
        onUndo: () => {
          input.restore(started.id).then(
            () => {
              show(input.ids);
              notify.info(i18n.t(AUDIENCE_KEYS.toast.undone, { ns: AUDIENCE_NS }));
            },
            () => undefined,
          );
        },
      });
    },
    [show],
  );

  return { hidden, schedule, startUndoable };
}
