import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { notifyError } from '@/shared/errors/errorHandler.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TIMING_MS,
} from '../../../automations.constants.ts';
import {
  automationKeys,
  deleteAutomation,
  duplicateAutomation,
  goLiveAutomation,
  pauseAutomation,
  restoreAutomation,
} from '../../automation-api.ts';
import type { PauseMode, TriggerType } from '../../automation-contracts.ts';
import {
  FEATURE_NOT_OFFERED,
  PLAN_LACKS_FEATURE,
  type ReadinessProblem,
  readinessProblems,
  recentlyChangedSeconds,
} from '../../automation-errors.ts';
import { notifyWarnings } from '../../automation-warnings.ts';
import { START_PICKER_KEYS } from '../../components/StartPicker/start-picker.constants.ts';
import { PLAN_LOCKABLE_FEATURES } from '../../plan-locks.ts';

/** Pure: whole seconds left on a status lock set at `lockedAt`, 0 when free. */
export function lockSecondsLeft(
  lockedAt: number | undefined,
  now: number,
  lockMs: number = AUTOMATIONS_TIMING_MS.toggleLock,
): number {
  if (lockedAt === undefined) return 0;
  const left = lockedAt + lockMs - now;
  return left > 0 ? Math.ceil(left / 1000) : 0;
}

/**
 * Pure: the toast after going live — on a paused account that it is on and answers nobody yet
 * (AU-S1), else resumed, the workspace's first live one, or plain live.
 */
function liveToastKey({
  accountPaused,
  resume,
  first,
}: {
  accountPaused: boolean;
  resume: boolean;
  first: boolean;
}): string {
  if (accountPaused) return KEYS.toast.onAccountPaused;
  if (resume) return KEYS.toast.resumed;
  return first ? KEYS.toast.firstLive : KEYS.toast.live;
}

/** How a status change ended. */
export type StatusOutcome =
  | { kind: 'done' }
  | { kind: 'locked' }
  | { kind: 'notReady'; problems: ReadinessProblem[] }
  | { kind: 'failed' };

interface Target {
  id: string;
  name: string;
  /** The status it had before the action (`live`, `paused`, `draft`…), when known. */
  status?: string;
  /** Its way to start, when known: names it in a "waiting on Meta" refusal (bug 49). */
  triggerType?: TriggerType;
}

/**
 * The automation status writes the list and the builder share: go live / resume, pause,
 * delete (+ Undo → restore), duplicate. A status change is locked for 10s per automation on
 * this screen (the prototype's `lockSet`), and magnozy-be's own `automation_recently_changed`
 * answers the same toast. No Undo on a status change: magnozy-be refuses a second change
 * inside those 10s, so an Undo inside the 7s window could never land (D-row in the report). What
 * magnozy-be warns about on a go-live or a restore follows the success toast (AU-T1). While the
 * account is paused (`accountPaused`) nothing it turns on is called live (AU-S1).
 */
export function useAutomationStatusActions({
  accountPaused = false,
}: { accountPaused?: boolean } = {}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const queryClient = useQueryClient();
  const locks = useRef(new Map<string, number>());

  const refresh = useCallback(
    () => void queryClient.invalidateQueries({ queryKey: automationKeys.all }),
    [queryClient],
  );

  const toastLocked = useCallback(
    (seconds: number) =>
      notify.info(t(KEYS.toast.locked, { count: seconds }), { id: 'automation-lock' }),
    [t],
  );

  /** A change that turned an automation on: a success, but only news while its account is paused. */
  const toastOn = useCallback(
    (key: string) => (accountPaused ? notify.info(t(key)) : notify.success(t(key))),
    [accountPaused, t],
  );

  /** `true` (and the toast) when this automation's status changed under 10s ago. */
  const isLocked = useCallback(
    (id: string) => {
      const left = lockSecondsLeft(locks.current.get(id), Date.now());
      if (left > 0) toastLocked(left);
      return left > 0;
    },
    [toastLocked],
  );

  /** magnozy-be's "waiting on Meta" refusal quotes the internal key: say it in words (bug 49). */
  const notOfferedMessage = useCallback(
    (triggerType: TriggerType | undefined) => {
      const start = triggerType
        ? t(START_PICKER_KEYS.rowTitle(triggerType), { defaultValue: '' })
        : '';
      return start
        ? t(KEYS.toast.notOffered, { start })
        : t(KEYS.toast.notOfferedUnnamed);
    },
    [t],
  );

  const settle = useCallback(
    (target: Target, error: unknown): StatusOutcome => {
      const { id } = target;
      const seconds = recentlyChangedSeconds(error);
      if (seconds !== null) {
        locks.current.set(
          id,
          Date.now() - AUTOMATIONS_TIMING_MS.toggleLock + seconds * 1000,
        );
        toastLocked(seconds);
        return { kind: 'locked' };
      }
      const problems = readinessProblems(error)?.map((problem) =>
        // magnozy-be's plan refusal names the step by its internal key ("reply_like_person"):
        // say it in the screen's own words, by the step's name when it is one we show (AU-L3).
        {
          if (problem.code === PLAN_LACKS_FEATURE) {
            const part = PLAN_LOCKABLE_FEATURES.find(
              (feature) => problem.field === `features.${feature}`,
            );
            return {
              ...problem,
              message: t(
                part ? KEYS.toast.planLacksPart(part) : KEYS.toast.planLacksFeature,
              ),
            };
          }
          if (problem.code === FEATURE_NOT_OFFERED && problem.field === 'trigger_type') {
            return { ...problem, message: notOfferedMessage(target.triggerType) };
          }
          return problem;
        },
      );
      if (problems) return { kind: 'notReady', problems };
      notifyError(error);
      return { kind: 'failed' };
    },
    [t, toastLocked, notOfferedMessage],
  );

  const goLive = useCallback(
    async (
      target: Target,
      { resume, first }: { resume: boolean; first: boolean },
    ): Promise<StatusOutcome> => {
      if (isLocked(target.id)) return { kind: 'locked' };
      let warnings: string[];
      try {
        warnings = await goLiveAutomation(target.id);
      } catch (error) {
        return settle(target, error);
      }
      locks.current.set(target.id, Date.now());
      refresh();
      toastOn(liveToastKey({ accountPaused, resume, first }));
      notifyWarnings(warnings);
      return { kind: 'done' };
    },
    [accountPaused, isLocked, refresh, settle, toastOn],
  );

  const pause = useCallback(
    async (target: Target, mode: PauseMode): Promise<StatusOutcome> => {
      if (isLocked(target.id)) return { kind: 'locked' };
      try {
        await pauseAutomation(target.id, mode);
      } catch (error) {
        return settle(target, error);
      }
      locks.current.set(target.id, Date.now());
      refresh();
      notify.success(
        t(mode === 'keep' ? KEYS.toast.pausedKeep : KEYS.toast.pausedCancel),
      );
      return { kind: 'done' };
    },
    [isLocked, refresh, settle, t],
  );

  /**
   * Undo of a delete: restore, then a live one goes live again. magnozy-be brings a live
   * automation back paused and starts no status lock on the restore, so "undo, then go live"
   * is never refused for timing (L-D16); a go-live refused for another reason (a readiness
   * problem, the plan) leaves it paused, and the toast says so (Round 2 #18).
   */
  const undoRemove = useCallback(
    async (target: Target, restoreKey: string) => {
      let warnings: string[];
      try {
        warnings = await restoreAutomation(target.id, restoreKey);
      } catch (error) {
        notifyError(error);
        return;
      }
      if (target.status !== 'live') {
        refresh();
        notify.success(t(KEYS.toast.restored));
        notifyWarnings(warnings);
        return;
      }
      try {
        const liveWarnings = await goLiveAutomation(target.id);
        locks.current.set(target.id, Date.now());
        toastOn(
          accountPaused ? KEYS.toast.restoredAccountPaused : KEYS.toast.restoredLive,
        );
        warnings.push(...liveWarnings);
      } catch {
        warnings.unshift(t(KEYS.toast.restoredPaused));
      } finally {
        refresh();
      }
      notifyWarnings(warnings);
    },
    [accountPaused, refresh, t, toastOn],
  );

  const remove = useCallback(
    async (target: Target): Promise<boolean> => {
      try {
        await deleteAutomation(target.id);
      } catch (error) {
        notifyError(error);
        return false;
      }
      refresh();
      const restoreKey = crypto.randomUUID();
      notify.undo(t(KEYS.toast.deleted), {
        id: `automation-deleted-${target.id}`,
        onUndo: () => void undoRemove(target, restoreKey),
      });
      return true;
    },
    [refresh, t, undoRemove],
  );

  const duplicate = useCallback(
    async (target: Target): Promise<string | null> => {
      try {
        const copyId = await duplicateAutomation(target.id, crypto.randomUUID());
        refresh();
        notify.success(t(KEYS.toast.duplicated));
        return copyId;
      } catch (error) {
        notifyError(error);
        return null;
      }
    },
    [refresh, t],
  );

  return { goLive, pause, remove, duplicate };
}
