import { AUTOMATIONS_KEYS as KEYS } from '../../automations.constants.ts';
import type { HealthProblem, ProblemKind } from '../../shared/automation-contracts.ts';
import { whyLinesOf } from '../../shared/problem-why.ts';

/** Which pill a problem row wears and what its fix button does. */
export type ProblemBadge = 'stopped' | 'degraded' | 'account';
/**
 * What a problem row's fix button does: retry failed messages, open the automation, or
 * reconnect the account.
 */
export type ProblemFix = 'retry' | 'open' | 'reconnect';

const ACCOUNT_KINDS: readonly ProblemKind[] = [
  'account_disconnected',
  'token_expiring',
  'token_expired',
  'permission_missing',
  'insights_refused',
  'webhooks_silent',
  'conversation_routing',
];

/** Pure: the pill of a problem — account-wide kinds, a stopped automation, or one that needs attention. */
export function problemBadge(kind: ProblemKind): ProblemBadge {
  if (ACCOUNT_KINDS.includes(kind)) return 'account';
  return kind === 'delivery_failing' ? 'degraded' : 'stopped';
}

/**
 * Pure: what the fix button does — every account kind reconnects (KICKOFF §5 `ORG/connect`), and
 * failing messages are retried unless their reasons say no retry can help (#29): then it opens.
 */
export function problemFix(problem: Pick<HealthProblem, 'kind' | 'reasons'>): ProblemFix {
  if (ACCOUNT_KINDS.includes(problem.kind)) return 'reconnect';
  if (problem.kind !== 'delivery_failing') return 'open';
  const lines = whyLinesOf(problem.reasons);
  return lines.length === 0 || lines.some(({ action }) => action === 'retry')
    ? 'retry'
    : 'open';
}

/** Pure: the copy keys of a problem's sentence and button, true to what the button does. */
export function problemWords(problem: Pick<HealthProblem, 'kind' | 'reasons'>): {
  detail: string;
  fix: string;
} {
  if (problem.kind === 'delivery_failing' && problemFix(problem) === 'open')
    return {
      detail: KEYS.problems.failingDetailOpen,
      fix: KEYS.problems.fix('delivery_stopped'),
    };
  return {
    detail: KEYS.problems.detail(problem.kind),
    fix: KEYS.problems.fix(problem.kind),
  };
}

const SIGNED_OUT_KINDS: readonly ProblemKind[] = [
  'token_expired',
  'account_disconnected',
];

/**
 * Pure: whether a problem is a signed-out Meta business — no automation, on a channel
 * connection, and its login ended. It gets its own pink "needs reconnecting" card
 * (automations.md › Business reconnect banner), not a row in the problems strip.
 */
export function isBusinessSignedOut(problem: {
  kind: ProblemKind;
  automation: unknown;
  channelConnectionId: string | null;
}): boolean {
  return (
    problem.automation === null &&
    problem.channelConnectionId !== null &&
    SIGNED_OUT_KINDS.includes(problem.kind)
  );
}
