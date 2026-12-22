import { useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { Info } from '@/shared/icons/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  AUTOMATIONS_KEYS as LIST_KEYS,
  AUTOMATIONS_NS,
} from '../../../../automations.constants.ts';
import { AskAdminNote, problemFix } from '../../../../components/ProblemsBanner/index.ts';
import { useProblemFix } from '../../../../hooks/useProblemFix/index.ts';
import { automationKeys, listHealthProblems } from '../../../../shared/automation-api.ts';
import type { HealthProblem } from '../../../../shared/automation-contracts.ts';
import { automationHrefs } from '../../../../shared/automation-hrefs.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for the builder's problems card: the automation, its account and the post jump. */
export interface ProblemsCardProps {
  /** The saved automation; problems show for a live one only. */
  automation: { id: string; status: string } | null;
  channelAccountId: string | null;
  handle: string | null;
  canFix: boolean;
  /** "Choose another post" jumps to Someone comments on (the builder is already open). */
  onChoosePost: () => void;
}

/** Pure: whether a problem's fix button does something from inside its own builder. */
function fixableHere(problem: HealthProblem): boolean {
  return problemFix(problem.kind) !== 'open' || problem.kind === 'post_unavailable';
}

/**
 * The editor's "Problems" card (automation-builder.md › Regions): only when this automation
 * has open problems — the same data and words as the list's banner, each with its fix.
 */
export function ProblemsCard({
  automation,
  channelAccountId,
  handle,
  canFix,
  onChoosePost,
}: ProblemsCardProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { t: tList } = useTranslation(AUTOMATIONS_NS);
  const navigate = useNavigate();
  const canReconnect = useCan({ permission: 'channel-account:manage' });
  const slug = useOrganizationStore((state) => state.organizationSlug);
  const query = useAppQuery({
    queryKey: automationKeys.problems(channelAccountId ?? '', null),
    queryFn: () =>
      listHealthProblems({ accountId: channelAccountId ?? '', connectionId: null }),
    enabled: channelAccountId !== null && automation?.status === 'live',
    notifyOnError: false,
  });
  const { busyId, fix } = useProblemFix({
    onReconnect: () =>
      void navigate({ href: automationHrefs.connect(`/organization/${slug ?? ''}`) }),
    onOpen: onChoosePost,
    onRetried: () => void query.refetch(),
  });
  const problems = (query.data ?? []).filter(
    (problem) => problem.automation?.id === automation?.id,
  );
  if (automation?.status !== 'live' || problems.length === 0) return null;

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
        {problems.map((problem) => (
          <li
            key={problem.id}
            className="flex items-center gap-3 max-sm:flex-col max-sm:items-stretch"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {tList(LIST_KEYS.problems.text(problem.kind))}
              </p>
              <p className="text-muted-foreground text-[0.8125rem]">
                {tList(LIST_KEYS.problems.detail(problem.kind), { handle })}
              </p>
            </div>
            {canFix && !canReconnect && problemFix(problem.kind) === 'reconnect' ? (
              <AskAdminNote problemId={problem.id} />
            ) : null}
            {canFix &&
            fixableHere(problem) &&
            (canReconnect || problemFix(problem.kind) !== 'reconnect') ? (
              <Button
                type="button"
                disabled={busyId === problem.id}
                aria-busy={busyId === problem.id}
                onClick={() => void fix(problem)}
                className="h-10 flex-none rounded-md max-sm:w-fit"
              >
                {tList(LIST_KEYS.problems.fix(problem.kind))}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
