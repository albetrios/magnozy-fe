import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccount } from '@/shared/hooks/useChannelAccounts/index.ts';
import { Info } from '@/shared/icons/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  AUTOMATIONS_KEYS as LIST_KEYS,
  AUTOMATIONS_NS,
} from '../../../../automations.constants.ts';
import { AskAdminNote, problemFix } from '../../../../components/ProblemsBanner/index.ts';
import { useProblemFix } from '../../../../hooks/useProblemFix/index.ts';
import { automationKeys, listHealthProblems } from '../../../../shared/automation-api.ts';
import {
  type AutomationRow,
  type HealthProblem,
  type ProblemKind,
  withTextRefusals,
} from '../../../../shared/automation-contracts.ts';
import { automationHrefs } from '../../../../shared/automation-hrefs.ts';
import { pausedAccountNote } from '../../../../shared/paused-account.ts';
import { type WhyAction, whyLinesOf } from '../../../../shared/problem-why.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for the builder's problems card: the automation, fix access and the jumps to its steps. */
export interface ProblemsCardProps {
  /** The saved automation; problems show for a live one only. */
  automation:
    | (Pick<AutomationRow, 'id' | 'name' | 'status' | 'health' | 'stoppedReason'> & {
        /** Its own account, which need not be the device's current pick. */
        channelAccountId: string;
      })
    | null;
  canFix: boolean;
  /** "Choose another post" jumps to Someone comments on (the builder is already open). */
  onChoosePost: () => void;
  /** "Edit message" jumps to its messages. */
  onEditMessage: () => void;
}

/**
 * The account's and its Meta business's problems that stop an automation (magnozy-be
 * `AUTOMATION_STOPPING_KINDS`). The others (login ending, insights, another app's chats) leave it
 * answering and stay in the list's strip.
 */
const ACCOUNT_STOPPING_KINDS: readonly ProblemKind[] = [
  'token_expired',
  'account_disconnected',
  'permission_missing',
  'webhooks_silent',
];

/**
 * Pure: the problems the card shows — the account's that stop it, then its own; never another
 * automation's. The account's only while its health reads `stopped` (the header's pill): a missing
 * comments permission, for one, does not stop an automation that starts from a message.
 */
function problemsOf(
  automation: NonNullable<ProblemsCardProps['automation']>,
  problems: readonly HealthProblem[],
): HealthProblem[] {
  const account = problems.filter(
    (problem) =>
      problem.automation === null &&
      automation.health === 'stopped' &&
      ACCOUNT_STOPPING_KINDS.includes(problem.kind),
  );
  const own = withTextRefusals(problems, [automation]).filter(
    (problem) => problem.automation?.id === automation.id,
  );
  return [...account, ...own];
}

/** Pure: whether a problem's fix button does something from inside its own builder. */
function fixableHere(problem: HealthProblem): boolean {
  if (problem.kind === 'post_unavailable' || problem.kind === 'text_refused') return true;
  return problemFix(problem) !== 'open';
}

/**
 * Pure: whether the card says why in its own words (#29): nothing got out (its reasons, or that all
 * still wait), or some failed for reasons magnozy-be names. Any other shows the strip's words.
 */
function saysWhy(problem: HealthProblem): boolean {
  if (problem.kind === 'delivery_stopped') return true;
  return problem.kind === 'delivery_failing' && problem.reasons.length > 0;
}

/**
 * The editor's "Problems" card (automation-builder.md › Regions): only when this automation
 * has open problems, or its account has one that stops it — the same data as the list's banner, each
 * with its fix. A delivery problem says why, with the next step per reason: the strip's "Open it to
 * see why" leads here (#29).
 */
export function ProblemsCard({
  automation,
  canFix,
  onChoosePost,
  onEditMessage,
}: ProblemsCardProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { t: tList } = useTranslation(AUTOMATIONS_NS);
  const navigate = useNavigate();
  const canReconnect = useCan({ permission: 'channel-account:manage' });
  const slug = useOrganizationStore((state) => state.organizationSlug);
  const account = useChannelAccount(automation?.channelAccountId ?? null);
  const accountId = account?.id ?? '';
  const connectionId = account?.connectionId ?? null;
  const query = useAppQuery({
    queryKey: automationKeys.problems(accountId, connectionId),
    queryFn: () => listHealthProblems({ accountId, connectionId }),
    enabled: account !== null && automation?.status === 'live',
    notifyOnError: false,
  });
  const { busyId, fix } = useProblemFix({
    onReconnect: () =>
      void navigate({ href: automationHrefs.connect(`/organization/${slug ?? ''}`) }),
    onOpen: (_id, kind) => (kind === 'text_refused' ? onEditMessage() : onChoosePost()),
    onRetried: () => void query.refetch(),
  });
  if (automation?.status !== 'live') return null;
  const pausedNote = pausedAccountNote(tList, {
    handle: atHandle(account),
    paused: account?.isPaused ? { accountId, canResume: canReconnect } : null,
  });
  const problems = problemsOf(automation, query.data ?? []);
  if (problems.length === 0) return null;

  return (
    <section
      data-testid={IDS.problems}
      data-slot="card"
      aria-label={t(KEYS.problemsTitle)}
      className="border-tone-butter-edge bg-card mb-4 rounded-lg border-[1.5px] p-4"
    >
      <h3 className="mb-2 flex items-center gap-2 text-sm font-bold">
        <Info aria-hidden className="size-4" />
        {t(KEYS.problemsTitle)}
      </h3>
      <ul className="flex flex-col gap-3">
        {problems.map((problem) =>
          saysWhy(problem) ? (
            <WhyItem
              key={problem.id}
              problem={problem}
              busy={busyId === problem.id}
              canFix={canFix}
              canReconnect={canReconnect}
              pausedNote={pausedNote}
              onAction={(action) =>
                action === 'edit' ? onEditMessage() : void fix(problem, action)
              }
            />
          ) : (
            <li
              key={problem.id}
              className="flex items-center gap-3 max-sm:flex-col max-sm:items-stretch"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">
                  {tList(LIST_KEYS.problems.text(problem.kind))}
                </p>
                <p className="text-muted-foreground text-[0.8125rem]">
                  {tList(LIST_KEYS.problems.detail(problem.kind), {
                    handle: atHandle(account),
                  })}
                </p>
              </div>
              {fixableHere(problem) ? (
                <FixButton
                  problemId={problem.id}
                  busy={busyId === problem.id}
                  canFix={canFix}
                  needsAdmin={problemFix(problem) === 'reconnect' && !canReconnect}
                  label={tList(LIST_KEYS.problems.fix(problem.kind))}
                  onClick={() => void fix(problem)}
                />
              ) : null}
            </li>
          ),
        )}
      </ul>
    </section>
  );
}

/** A fix button, or "Ask an Admin" where the fix is a reconnect this member may not do. */
function FixButton(props: {
  problemId: string;
  busy: boolean;
  canFix: boolean;
  needsAdmin: boolean;
  label: string;
  onClick: () => void;
}) {
  if (!props.canFix) return null;
  if (props.needsAdmin) return <AskAdminNote problemId={props.problemId} />;
  return (
    <Button
      type="button"
      disabled={props.busy}
      aria-busy={props.busy}
      onClick={props.onClick}
      className="h-10 flex-none rounded-md max-sm:w-fit"
    >
      {props.label}
    </Button>
  );
}

/** The list's button words for each action (the same fix, the same word). */
const ACTION_KIND = {
  reconnect: 'token_expired',
  edit: 'text_refused',
  retry: 'delivery_failing',
} as const satisfies Record<WhyAction, HealthProblem['kind']>;

/** A delivery problem with its reasons: how many messages, why, the next step and its button. */
function WhyItem({
  problem,
  busy,
  canFix,
  canReconnect,
  pausedNote,
  onAction,
}: {
  problem: HealthProblem;
  busy: boolean;
  canFix: boolean;
  canReconnect: boolean;
  /** Said in place of a next step that has people answered meanwhile, while the account is paused. */
  pausedNote: string | null;
  onAction: (action: WhyAction) => void;
}) {
  const { t } = useTranslation(BUILDER_NS);
  const { t: tList } = useTranslation(AUTOMATIONS_NS);
  const lines = whyLinesOf(problem.reasons);
  return (
    <li>
      <p className="text-sm font-semibold">
        {tList(LIST_KEYS.problems.text(problem.kind))}
      </p>
      <p className="text-muted-foreground text-[0.8125rem]">
        {t(
          problem.kind === 'delivery_stopped'
            ? KEYS.problemsStopped
            : KEYS.problemsFailing,
        )}
      </p>
      <ul data-testid={IDS.problemWhy} className="mt-2 flex flex-col gap-2">
        {lines.length === 0 ? (
          <li className="text-[0.8125rem]">
            <p>{t(KEYS.problemsWaiting)}</p>
            <p className="text-muted-foreground">
              {pausedNote ?? t(KEYS.problemsWaitingNext)}
            </p>
          </li>
        ) : null}
        {lines.map(({ group, count, action }) => (
          <li
            key={group}
            className="flex items-center gap-3 text-[0.8125rem] max-sm:flex-col max-sm:items-stretch"
          >
            <div className="min-w-0 flex-1">
              <p>{t(KEYS.problemWhy(group), { count })}</p>
              <p className="text-muted-foreground">
                {(group === 'late' && pausedNote) || t(KEYS.problemWhyNext(group))}
              </p>
            </div>
            {action ? (
              <FixButton
                problemId={problem.id}
                busy={busy}
                canFix={canFix}
                needsAdmin={action === 'reconnect' && !canReconnect}
                label={tList(LIST_KEYS.problems.fix(ACTION_KIND[action]))}
                onClick={() => onAction(action)}
              />
            ) : null}
          </li>
        ))}
      </ul>
    </li>
  );
}
