import { useState } from 'react';

import { notifyError } from '@/shared/errors/errorHandler.ts';

import { problemFix } from '../../components/ProblemsBanner/index.ts';
import { retryFailedMessages } from '../../shared/automation-api.ts';
import type { HealthProblem } from '../../shared/automation-contracts.ts';

/**
 * Options for `useProblemFix`: where a reconnect or an open goes, and what runs after a
 * retry is queued.
 */
export interface ProblemFixOptions {
  /** Account-wide problems: `ORG/connect` (KICKOFF §5). */
  onReconnect: () => void;
  /** A stopped automation: its builder. */
  onOpen: (automationId: string) => void;
  /** After a retry is queued: refresh the strip. */
  onRetried: () => void;
}

/**
 * The problems strip's fix buttons: Reconnect, Open / Choose another post (the builder), and
 * Retry failed (`POST …/failed-messages/retry`, its button busy while it runs).
 */
export function useProblemFix({ onReconnect, onOpen, onRetried }: ProblemFixOptions) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const fix = async (problem: HealthProblem) => {
    const kind = problemFix(problem.kind);
    if (kind === 'reconnect') {
      onReconnect();
      return;
    }
    if (!problem.automation) return;
    if (kind === 'open') {
      onOpen(problem.automation.id);
      return;
    }
    setBusyId(problem.id);
    try {
      await retryFailedMessages(problem.automation.id, crypto.randomUUID());
      onRetried();
    } catch (error) {
      notifyError(error);
    } finally {
      setBusyId(null);
    }
  };

  return { busyId, fix };
}
