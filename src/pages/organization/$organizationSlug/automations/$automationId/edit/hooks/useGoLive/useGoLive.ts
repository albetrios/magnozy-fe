import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { notify } from '@/shared/notify/index.ts';

import { automationKeys } from '../../../../shared/automation-api.ts';
import type { PauseMode } from '../../../../shared/automation-contracts.ts';
import { useAutomationStatusActions } from '../../../../shared/hooks/useAutomationStatusActions/index.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import type { AutomationDetail } from '../../edit.contracts.ts';
import { type BuilderIssue, isPlanLock } from '../../edit.validation.ts';
import { isFirstLiveOf } from './go-live.model.ts';

/**
 * Options for `useGoLive`: the automation, its go-live problems, the quiet save it runs
 * first and the jump to a flagged step.
 */
export interface GoLiveOptions {
  detail: AutomationDetail | null;
  name: string;
  /** Its account is paused in Settings: going live answers nobody yet, so nothing celebrates (AU-S1). */
  accountPaused?: boolean;
  /** The current go-live problems; the first one is named instead of asking. */
  issues: readonly BuilderIssue[];
  /** Saves unsaved edits first, quietly (no toast, no move to the new id yet). */
  saveQuietly: () => Promise<AutomationDetail | null>;
  /** Whether there are unsaved edits (or nothing saved yet). */
  needsSave: boolean;
  /**
   * The go-live problems against a fresh read of the plan (AU-L3): asked when the first one is a
   * part the plan leaves off, so an upgrade made since — in another tab too — opens it.
   */
  recheckLocks: () => Promise<readonly BuilderIssue[]>;
  jump: (issue: BuilderIssue) => void;
  /** A first save that could not go live still moves to the new id. */
  onCreated: (detail: AutomationDetail) => void;
  /** After the confetti, or at once without it: back to the list (D6). */
  onDone: () => void;
}

/** Pure: whether Instagram's refusals stopped it and no edit of its text has cleared that yet. */
function isTextRefused(detail: Pick<AutomationDetail, 'stoppedReason'> | null): boolean {
  return detail?.stoppedReason === 'bad_text';
}

/**
 * Go live from the builder (D6): the header button (footer ≤767) names the first problem and
 * jumps to it, else asks to confirm; confirming saves unsaved edits, goes live, plays the
 * confetti (none while the account is paused), then returns to the list. Pause asks first, with "Keep follow-ups already on the way"
 * (`keep`, on by default: they wait while paused and go out once it is on again).
 */
export function useGoLive(options: GoLiveOptions) {
  const { t } = useTranslation(BUILDER_NS);
  const queryClient = useQueryClient();
  const accountPaused = options.accountPaused === true;
  const actions = useAutomationStatusActions({ accountPaused });
  const [asking, setAsking] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [pausing, setPausing] = useState(false);

  /** Resumed with the same text it would answer nobody (#25): say so and go to its messages. */
  const sayTextRefused = () => {
    notify.info(t(KEYS.issue('textRefused')));
    options.jump({ key: 'textRefused', step: 'messages' });
  };

  /** A plan read is on the way: another press waits for it. */
  const checking = useRef(false);

  const decide = (issues: readonly BuilderIssue[]) => {
    const first = issues[0];
    if (first) {
      // A pointer to what is left to fill, not a failure: the prototype's plain toast (green dot).
      notify.info(t(KEYS.issue(first.key), first.params ?? {}));
      options.jump(first);
      return;
    }
    // Unsaved edits may be the new text: the save decides, in `confirm`.
    if (!options.needsSave && isTextRefused(options.detail)) {
      sayTextRefused();
      return;
    }
    setAsking(true);
  };

  const request = () => {
    if (checking.current) return;
    if (!isPlanLock(options.issues[0])) {
      decide(options.issues);
      return;
    }
    checking.current = true;
    void options
      .recheckLocks()
      .then(decide)
      .finally(() => {
        checking.current = false;
      });
  };

  const confirm = async () => {
    const saved = options.needsSave ? await options.saveQuietly() : options.detail;
    if (!saved) return;
    if (isTextRefused(saved)) {
      setAsking(false);
      sayTextRefused();
      return;
    }
    const created = options.detail === null;
    const lists = queryClient
      .getQueriesData({ queryKey: [...automationKeys.all, 'list'] })
      .map(([, rows]) => rows);
    const outcome = await actions.goLive(
      { id: saved.id, name: options.name, triggerType: saved.values.triggerType },
      { resume: saved.status === 'paused', first: isFirstLiveOf(lists) },
    );
    setAsking(false);
    if (outcome.kind === 'done') {
      if (accountPaused) options.onDone();
      else setCelebrating(true);
      return;
    }
    if (outcome.kind === 'notReady') {
      notify.error(outcome.problems.map((problem) => problem.message).join('. '));
    }
    if (created) options.onCreated(saved);
  };

  /** Pause after its confirm (the list's dialog): `keep` holds follow-ups already on the way until it is on again. */
  const pause = async (mode: PauseMode) => {
    if (!options.detail) return;
    await actions.pause({ id: options.detail.id, name: options.name }, mode);
    setPausing(false);
  };

  return {
    asking,
    setAsking,
    request,
    confirm,
    pause,
    pausing,
    setPausing,
    celebrating,
    finish: () => {
      setCelebrating(false);
      options.onDone();
    },
  };
}
