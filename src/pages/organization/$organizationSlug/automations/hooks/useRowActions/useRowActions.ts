import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { brokenLinkPromise, missingStarterLink } from '@/shared/app/starter-message.ts';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  ANSWER_MISSED_DAYS,
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
} from '../../automations.constants.ts';
import { canAnswerMissedComments, toggleActionOf } from '../../automations.model.ts';
import {
  getAutomationContent,
  getOpenAutomationBackfill,
  startAutomationBackfill,
} from '../../shared/automation-api.ts';
import type { AutomationRow as Row } from '../../shared/automation-contracts.ts';
import {
  backfillRefusalOf,
  PLAN_LACKS_FEATURE,
  type ReadinessProblem,
} from '../../shared/automation-errors.ts';
import { useAutomationStatusActions } from '../../shared/hooks/useAutomationStatusActions/index.ts';
import { useFetchPlanLocks } from '../../shared/hooks/usePlanLocks/index.ts';
import { planPartsOn, type PlanPartSwitches } from '../../shared/plan-locks.ts';
import {
  COMMENT_TRIGGERS,
  hasHelloStep,
  TRIGGER_META,
} from '../../shared/trigger-catalog.ts';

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
  /** The account is paused in Settings: nothing turned on or checked here answers yet (AU-S1). */
  accountPaused?: boolean;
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
export function useRowActions({
  accountPaused = false,
  isFirstLive,
  openRow,
  ...access
}: RowActionsOptions) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const actions = useAutomationStatusActions({ accountPaused });
  const fetchPlanLocks = useFetchPlanLocks();
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [keepFollowUps, setKeepFollowUps] = useState(true);
  const [answerMissedDays, setAnswerMissedDays] = useState<number>(
    ANSWER_MISSED_DAYS.default,
  );
  /** What the confirm opens next once it closes (a go-live magnozy-be refused). */
  const nextPending = useRef<PendingAction | null>(null);
  /**
   * The press whose row is read before its go-live: the same row pressed again waits, any other
   * action takes over. Each press is its own object, so a dropped read never counts again.
   */
  const goLivePress = useRef<{ rowId: string } | null>(null);
  const dropGoLiveRead = () => {
    goLivePress.current = null;
  };
  const denied = () => notify.info(t(KEYS.toast.viewer));

  /**
   * The parts that are on and the account's plan leaves off (AU-L3), worded as magnozy-be's own
   * refusal is. It refuses a resume as it does a first go-live. The plan is read only for an
   * automation that uses such a part; a failed read rejects, as {@link missingPartsOf} does.
   */
  const planProblemsOf = async (
    content: PlanPartSwitches,
  ): Promise<ReadinessProblem[]> => {
    const parts = planPartsOn(content);
    if (parts.length === 0) return [];
    const locks = await fetchPlanLocks();
    return parts
      .filter((part) => locks.has(part))
      .map((part) => ({
        field: `features.${part}`,
        message: t(KEYS.toast.planLacksPart(part)),
        code: PLAN_LACKS_FEATURE,
      }));
  };

  /**
   * What the screen refuses first, by name ("can't go live yet", automations.md › Go live
   * (Draft)), before it promises answers: a part the plan leaves off (AU-L3), and what
   * magnozy-be would let go live — a draft without words, a starter message without the
   * link button it promises (#16), a ready-made hello or follow request whose promised link no message
   * gives (#24), and a paused one whose text Instagram still refuses (#25: resumed,
   * it would answer nobody). A failed read rejects: nothing is offered unchecked.
   */
  const missingPartsOf = async (row: Row): Promise<ReadinessProblem[]> => {
    const content = await getAutomationContent(row.id);
    const copy = KEYS.confirm.notReady;
    const problems: ReadinessProblem[] = [];
    if (content.stoppedReason === 'bad_text') {
      problems.push({ field: 'steps.messages', message: t(copy.textRefused) });
    }
    if (needsKeywordCheck(row) && content.keywords.length === 0) {
      problems.push({ field: 'keywords', message: t(copy.noKeywords) });
    }
    problems.push(...(await planProblemsOf(content)));
    const link = missingStarterLink({
      isCommentStart: COMMENT_TRIGGERS.includes(row.triggerType),
      ...content,
    });
    if (link) {
      problems.push({
        field: `steps.messages.${link.n - 1}`,
        message: t(link.canAddLink ? copy.noLink : copy.noLinkHere, { n: link.n }),
      });
      return problems;
    }
    const helloOn = content.helloOn && hasHelloStep(row.triggerType);
    const promise = brokenLinkPromise({ ...content, helloOn });
    if (promise) {
      problems.push({
        field: `steps.${promise}`,
        message: t(promise === 'hello' ? copy.helloLink : copy.followLink),
      });
    }
    return problems;
  };

  const askToggle = async (row: Row) => {
    if (!allowWrite(access.canWrite, denied)) return;
    setKeepFollowUps(true);
    const kind = toggleActionOf(row);
    if (kind === 'pause') {
      dropGoLiveRead();
      setPending({ kind, row });
      return;
    }
    if (goLivePress.current?.rowId === row.id) return;
    const press = { rowId: row.id };
    goLivePress.current = press;
    const isPressedLast = () => goLivePress.current === press;
    try {
      const problems = await missingPartsOf(row);
      if (!isPressedLast()) return;
      const next: PendingAction =
        problems.length > 0 ? { kind: 'notReady', row, problems } : { kind, row };
      // A confirm opened while the row was read stays.
      setPending((open) => open ?? next);
    } catch (error) {
      if (isPressedLast()) notifyError(error, { id: 'automation-go-live-check' });
    } finally {
      if (isPressedLast()) dropGoLiveRead();
    }
  };

  const askDelete = (row: Row) => {
    if (!allowWrite(access.canDelete, denied)) return;
    dropGoLiveRead();
    setPending({ kind: 'delete', row });
  };

  const askAnswerMissed = async (row: Row) => {
    if (!(canAnswerMissedComments(row) && allowWrite(access.canWrite, denied))) return;
    // The list rows do not carry `open_backfill`: a read already queued or reading (the one
    // magnozy-be queues on go-live included) is said here rather than refused after confirm.
    const open = await getOpenAutomationBackfill(row.id).catch(() => null);
    if (open) {
      notify.info(
        t(
          accountPaused
            ? KEYS.toast.backfillAccountPaused
            : KEYS.toast.backfillRefused('automation_backfill_in_progress'),
        ),
      );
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
    if (accountPaused) notify.info(t(KEYS.toast.backfillAccountPaused));
    else notify.success(t(KEYS.toast.backfillStarted));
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
    /** Leaving the list for another screen: a go-live still being read asks nothing over it. */
    dropGoLiveRead,
    askToggle,
    askDelete,
    askAnswerMissed,
    duplicate,
  };
}
