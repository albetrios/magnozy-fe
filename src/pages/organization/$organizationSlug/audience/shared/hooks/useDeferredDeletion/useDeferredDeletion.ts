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

/**
 * D34: meepzo-be cannot undo a contact delete, so the DELETE waits out the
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

  return { hidden, schedule };
}
