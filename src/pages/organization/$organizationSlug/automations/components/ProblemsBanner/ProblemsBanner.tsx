import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { AlertCircle, OctagonAlert, X } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { HealthProblem } from '../../shared/automation-contracts.ts';
import { isBusinessSignedOut, problemBadge, problemFix } from './problem-look.ts';

/**
 * Props for the automations problems banner: the open problems, fix access and progress,
 * and its fix and hide handlers.
 */
export interface ProblemsBannerProps {
  problems: readonly HealthProblem[];
  /** The account's handle, for the account-wide wording. */
  handle: string;
  /** Owner/Admin/Editor see fix buttons (`canFix = canWrite`). */
  canFix: boolean;
  /**
   * Owner/Admin may reconnect (`channel-account:manage`); without it a Reconnect fix shows
   * "Ask an Admin to reconnect." in the button's place (bug 14).
   */
  canReconnect: boolean;
  /** The problem being fixed right now (its button spins and locks). */
  busyId: string | null;
  onFix: (problem: HealthProblem) => void;
  onHide: () => void;
}

const BADGE_CLASSES = {
  stopped: 'bg-tone-blush text-tone-blush-foreground',
  degraded: 'bg-tone-butter text-tone-butter-foreground',
  account: 'bg-tone-sky text-tone-sky-foreground',
} as const;

/**
 * The problems strip (automations.md › Problems banner): a `region` card with a butter hard
 * border, one row per open problem — pill · "{automation}: {text}" + detail · fix button. The
 * × hides it for this visit (the parent keeps that in state) and toasts where problems still show.
 */
export function ProblemsBanner(props: ProblemsBannerProps) {
  const { problems } = props;
  const signedOut = problems.filter((problem) => isBusinessSignedOut(problem));
  const rest = problems.filter((problem) => !isBusinessSignedOut(problem));
  if (problems.length === 0) return null;
  return (
    <>
      {rest.length > 0 ? <ProblemsStrip {...props} problems={rest} /> : null}
      {signedOut.map((problem) => (
        <BusinessReconnectCard key={problem.id} {...props} problem={problem} />
      ))}
    </>
  );
}

/**
 * The signed-out Meta business (automations.md › Business reconnect banner): its own blush
 * card — alert tile, "needs reconnecting", what stopped, one filled Reconnect.
 */
function BusinessReconnectCard({
  problem,
  handle,
  canFix,
  canReconnect,
  busyId,
  onFix,
}: Omit<ProblemsBannerProps, 'problems' | 'onHide'> & { problem: HealthProblem }) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  return (
    <section
      aria-label={t(KEYS.problems.business.region)}
      data-testid={IDS.businessReconnect}
      data-slot="card"
      className="border-tone-blush-edge bg-card motion-safe:animate-rise mb-4 flex items-center gap-3 rounded-2xl border-[1.5px] p-4 shadow-(--elevation-card) max-sm:flex-col max-sm:items-stretch"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span
          aria-hidden
          className="bg-tone-blush text-tone-blush-foreground flex size-9 flex-none items-center justify-center rounded-xl"
        >
          <AlertCircle className="size-4.5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-base font-bold">
            {t(KEYS.problems.business.title)}
          </h2>
          <p className="text-muted-foreground text-[0.8125rem]">
            {t(KEYS.problems.business.body, { handle })}
          </p>
        </div>
      </div>
      {canFix && !canReconnect ? <AskAdminNote problemId={problem.id} /> : null}
      {canFix && canReconnect ? (
        <Button
          type="button"
          size="sm"
          disabled={busyId === problem.id}
          aria-busy={busyId === problem.id}
          data-fix="reconnect"
          data-testid={IDS.problemFix(problem.id)}
          onClick={() => onFix(problem)}
          className="flex-none max-sm:min-h-12 max-sm:w-full"
        >
          {t(KEYS.problems.business.fix)}
        </Button>
      ) : null}
    </section>
  );
}

/**
 * Shown in a Reconnect button's place to a member who can edit automations but not manage
 * connected accounts (an Editor): reconnecting needs an Owner or Admin (bug 14).
 */
export function AskAdminNote({ problemId }: { problemId: string }) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  return (
    <p
      data-testid={IDS.problemAskAdmin(problemId)}
      className="text-muted-foreground flex-none text-[0.8125rem] max-sm:w-full"
    >
      {t(KEYS.problems.askAdmin)}
    </p>
  );
}

/** The butter strip of automation (and other account) problems, with its × to hide it. */
function ProblemsStrip(props: ProblemsBannerProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { problems, handle, canFix, canReconnect, busyId } = props;
  return (
    <section
      aria-label={t(KEYS.problems.region)}
      data-testid={IDS.problems}
      data-slot="card"
      className="border-tone-butter-edge bg-card motion-safe:animate-rise mb-4 rounded-2xl border-[1.5px] p-4 shadow-(--elevation-card)"
    >
      <header className="mb-2 flex items-center gap-3">
        <span
          aria-hidden
          className="bg-tone-butter text-tone-butter-foreground flex size-9 flex-none items-center justify-center rounded-xl"
        >
          <AlertCircle className="size-4.5" />
        </span>
        <h2 className="font-heading flex-1 text-base font-bold">
          {t(KEYS.problems.title, { count: problems.length })}
        </h2>
        <button
          type="button"
          onClick={props.onHide}
          data-testid={IDS.problemsHide}
          data-slot="icon-button"
          aria-label={t(KEYS.problems.hide)}
          title={t(KEYS.problems.hide)}
          className="hover:bg-foreground/8 flex size-9 items-center justify-center rounded-lg"
        >
          <X aria-hidden className="size-4" />
        </button>
      </header>
      <ul className="divide-border divide-y">
        {problems.map((problem) => {
          const badge = problemBadge(problem.kind);
          const subject = problem.automation?.name ?? t(KEYS.problems.account);
          return (
            <li
              key={problem.id}
              className="flex items-center gap-3 py-3 max-sm:flex-col max-sm:items-stretch"
            >
              <span
                data-slot="pill"
                className={cn(
                  'inline-flex w-fit flex-none items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                  BADGE_CLASSES[badge],
                )}
              >
                {badge === 'stopped' ? (
                  <OctagonAlert aria-hidden className="size-3" />
                ) : null}
                {t(KEYS.problems.badge(badge))}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {subject}: {t(KEYS.problems.text(problem.kind))}
                </p>
                <p className="text-muted-foreground text-[0.8125rem]">
                  {t(KEYS.problems.detail(problem.kind), { handle })}
                </p>
              </div>
              {canFix && !canReconnect && problemFix(problem.kind) === 'reconnect' ? (
                <AskAdminNote problemId={problem.id} />
              ) : null}
              {canFix && (canReconnect || problemFix(problem.kind) !== 'reconnect') ? (
                <Button
                  type="button"
                  size="sm"
                  disabled={busyId === problem.id}
                  aria-busy={busyId === problem.id}
                  data-fix={problemFix(problem.kind)}
                  data-testid={IDS.problemFix(problem.id)}
                  onClick={() => props.onFix(problem)}
                  className="flex-none max-sm:min-h-12 max-sm:w-full"
                >
                  {t(KEYS.problems.fix(problem.kind))}
                </Button>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
