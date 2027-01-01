import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { automationTotalsQueryKey } from '@/shared/api/automation-totals-api.ts';
import {
  atHandle,
  type ChannelAccount,
} from '@/shared/api/channel-accounts-contracts.ts';
import { LoadMoreRow } from '@/shared/components/LoadMoreRow/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import { useNow } from '@/shared/hooks/useNow/index.ts';
import { notify } from '@/shared/notify/index.ts';
import {
  useGettingStartedHidden,
  useGettingStartedStore,
} from '@/shared/store/useGettingStartedStore/index.ts';
import { useOnboardingStore } from '@/shared/store/useOnboardingStore/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import {
  emptyReason,
  filterRows,
  heroNumbers,
  ideasFor,
  SERVER_SORT,
  statusCounts,
} from '../../automations.model.ts';
import {
  type AutomationsSearch,
  validateAutomationsSearch,
} from '../../automations.search.ts';
import { useProblemFix } from '../../hooks/useProblemFix/index.ts';
import { type RowActionsAccess, useRowActions } from '../../hooks/useRowActions/index.ts';
import { useShownWindow } from '../../hooks/useShownWindow/index.ts';
import {
  automationKeys,
  getOnboardingChecklist,
  listAutomations,
  listAutomationSuggestions,
  listHealthProblems,
} from '../../shared/automation-api.ts';
import { withTextRefusals } from '../../shared/automation-contracts.ts';
import { automationHrefs } from '../../shared/automation-hrefs.ts';
import { useMediaPreviews } from '../../shared/hooks/usePickableMedia/index.ts';
import { pausedAccountNote } from '../../shared/paused-account.ts';
import { AutomationRow } from '../AutomationRow/index.ts';
import { AutomationsHero } from '../AutomationsHero/index.ts';
import { ControlRail } from '../ControlRail/index.ts';
import {
  GettingStarted,
  type GettingStartedAnswering,
  type GettingStartedStep,
} from '../GettingStarted/GettingStarted.tsx';
import { ListState } from '../ListState/index.ts';
import { ProblemsBanner } from '../ProblemsBanner/index.ts';
import { StatusConfirm } from '../StatusConfirm/index.ts';
import { WorthAddingNext } from '../WorthAddingNext/index.ts';

/** Swipe rows below the wide-row breakpoint on touch screens (automations.md › Card rows ≤999). */
const SWIPE_QUERY = '(max-width: 62.4375rem) and (pointer: coarse)';

/** The list query's status as the list's state. */
const LIST_STATE = { pending: 'loading', error: 'error', success: 'ready' } as const;

/**
 * Keeps the top bar's count in step with the page's (AU-L2): when the page's own answering count
 * moves — an automation's dates start or end while it is open — the shell's totals are read again.
 * `answering` is `null` while the list loads; the first number known is not a move.
 */
function useTotalsInStep(accountId: string, answering: number | null) {
  const queryClient = useQueryClient();
  const last = useRef<{ accountId: string; answering: number } | null>(null);
  useEffect(() => {
    if (answering === null) return;
    const before = last.current;
    last.current = { accountId, answering };
    if (before?.accountId !== accountId || before.answering === answering) return;
    void queryClient.invalidateQueries({ queryKey: automationTotalsQueryKey(accountId) });
  }, [accountId, answering, queryClient]);
}

/** Pure: what the getting-started card may say of the live step — only what holds now. */
function answeringOf(accountPaused: boolean, live: number): GettingStartedAnswering {
  if (accountPaused) return 'accountPaused';
  return live > 0 ? 'answering' : 'notAnswering';
}

/**
 * Props for the automations home: the account, the org base path for hrefs and the
 * caller's row access.
 */
export interface AutomationsHomeProps {
  account: ChannelAccount;
  /** `/organization/<slug>` — the base of the hrefs the list opens. */
  base: string;
  access: RowActionsAccess;
}

/**
 * The list once an account is known: hero, problems strip, control rail and the rows. Status,
 * health and search filter the account's automations on the client (exact counts); the sort
 * is the server's. Every control value lives in the URL. A paused account is said in the hero
 * and on every live row, with a way to resume it for whoever may (AU-S1).
 */
export function AutomationsHome({ account, base, access }: AutomationsHomeProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const search = validateAutomationsSearch(useSearch({ strict: false }));
  const sort = search.sort ?? 'newest';
  const swipe = useMediaQuery(SWIPE_QUERY, false);
  const [problemsHidden, setProblemsHidden] = useState(false);
  const handle = atHandle(account) ?? account.handle;
  // Connecting, reconnecting and resuming an account are one permission.
  const canManageAccount = useCan({ permission: 'channel-account:manage' });

  const list = useAppQuery({
    queryKey: automationKeys.list(account.id, SERVER_SORT[sort]),
    queryFn: () =>
      listAutomations(account.id, SERVER_SORT[sort], (totals) =>
        queryClient.setQueryData(automationTotalsQueryKey(account.id), totals),
      ),
    notifyOnError: false,
  });
  const problemsQuery = useAppQuery({
    queryKey: automationKeys.problems(account.id, account.connectionId),
    queryFn: () =>
      listHealthProblems({ accountId: account.id, connectionId: account.connectionId }),
    notifyOnError: false,
  });

  // "Worth adding next" sits below the list, so it reads magnozy-be's suggestions after it; a
  // failed read just shows no ideas.
  const suggestions = useAppQuery({
    queryKey: automationKeys.suggestions(account.id),
    queryFn: () => listAutomationSuggestions(account.id),
    enabled: !list.isPending,
    notifyOnError: false,
  });

  const rows = list.data ?? [];
  const problems = withTextRefusals(problemsQuery.data ?? [], rows);
  // Re-read every minute: an automation's dates start and end while the page is open.
  const context = { accountPaused: account.isPaused, now: useNow().getTime() };
  const counts = statusCounts(rows, context);
  const hero = heroNumbers(rows, context);
  const paused = account.isPaused
    ? { accountId: account.id, canResume: canManageAccount }
    : null;
  const shown = filterRows(rows, search, context);
  const shownWindow = useShownWindow(shown.length, JSON.stringify(search));
  const previews = useMediaPreviews(
    rows.flatMap((row) => (row.postId === null ? [] : [row.postId])),
  );
  const empty = emptyReason(rows.length, shown.length, search, counts.notAnswering);
  useTotalsInStep(account.id, list.isSuccess ? hero.live : null);

  const go = (href: string) => {
    rowActions.dropGoLiveRead();
    void navigate({ href });
  };
  const openRow = (row: { id: string }, options?: { copy?: boolean }) =>
    go(automationHrefs.edit(base, row.id, options));
  const openNew = () => go(automationHrefs.create(base));
  const setSearch = (patch: Partial<AutomationsSearch>) =>
    void navigate({
      to: '.',
      search: (prev) => ({ ...prev, ...patch }),
      hash: true,
      replace: true,
    });

  const rowActions = useRowActions({
    ...access,
    accountPaused: account.isPaused,
    isFirstLive: hero.live + hero.stopped + hero.heldBack + counts.paused === 0,
    openRow,
  });
  const problemFix = useProblemFix({
    onReconnect: () => go(automationHrefs.connect(base)),
    onOpen: (id) => openRow({ id }),
    onRetried: () => void problemsQuery.refetch(),
  });

  return (
    <>
      <AutomationsHero
        live={hero.live}
        stopped={hero.stopped}
        heldBack={hero.heldBack}
        runs={hero.runs}
        handle={handle}
        followers={account.followersCount ?? null}
        loading={list.isPending}
        paused={paused}
      />
      <GettingStartedSlot
        accountId={account.id}
        live={hero.live + hero.stopped + hero.heldBack > 0}
        answering={answeringOf(account.isPaused, hero.live)}
        onStep={(step) => {
          if (step === 'connect') go(automationHrefs.connect(base));
          else if (step === 'live') openNew();
          else if (step === 'inbox') go(`${base}/inbox`);
          else void navigate({ to: '.', hash: settingsHash('organization', 'members') });
        }}
      />
      {problemsHidden ? null : (
        <ProblemsBanner
          problems={problems}
          handle={account.handle}
          canFix={access.canWrite}
          canReconnect={canManageAccount}
          busyId={problemFix.busyId}
          onFix={(problem) => void problemFix.fix(problem)}
          onHide={() => {
            setProblemsHidden(true);
            notify.info(t(KEYS.toast.problemsHidden));
          }}
        />
      )}
      <ControlRail
        status={search.status}
        health={search.health}
        sort={sort}
        query={search.q ?? ''}
        counts={counts}
        loading={list.isPending}
        hasProblems={problems.length > 0}
        canCreate={access.canCreate}
        onStatus={(status) => setSearch({ status })}
        onHealth={(health) => setSearch({ health })}
        onSort={(value) => setSearch({ sort: value === 'newest' ? undefined : value })}
        onQuery={(q) => setSearch({ q: q || undefined })}
        onNew={openNew}
      />
      <ListState
        state={LIST_STATE[list.status]}
        isRetrying={list.isFetching}
        onRetry={() => void list.refetch()}
        empty={empty}
        canCreate={access.canCreate}
        onNew={openNew}
        onShowAll={() =>
          setSearch({ status: undefined, health: undefined, q: undefined })
        }
        onShowNotAnswering={() =>
          setSearch({ status: 'notAnswering', health: undefined })
        }
      >
        <ul data-testid={IDS.list} className="flex flex-col gap-3">
          {shown.slice(0, shownWindow.count).map((row, index) => (
            <li key={row.id}>
              <AutomationRow
                row={row}
                context={context}
                media={row.postId ? (previews.get(row.postId) ?? null) : null}
                index={index}
                swipe={swipe}
                onOpen={() => openRow(row)}
                onToggle={() => void rowActions.askToggle(row)}
                onDuplicate={() => rowActions.duplicate(row)}
                onAnswerMissed={() => void rowActions.askAnswerMissed(row)}
                onDelete={() => rowActions.askDelete(row)}
              />
            </li>
          ))}
        </ul>
        <LoadMoreRow
          paging={shownWindow.paging}
          label={t(KEYS.list.loadMore)}
          testId={IDS.loadMore}
          className="pt-3"
        />
      </ListState>
      {list.status === 'success' && rows.length > 0 && !search.q ? (
        <WorthAddingNext
          ideas={ideasFor(suggestions.data ?? [])}
          handle={handle}
          onPick={(trigger) => go(automationHrefs.draft(base, trigger))}
        />
      ) : null}
      <StatusConfirm
        pending={rowActions.pending}
        pausedNote={pausedAccountNote(t, { handle, paused })}
        keepFollowUps={rowActions.keepFollowUps}
        onKeepFollowUps={rowActions.setKeepFollowUps}
        answerMissedDays={rowActions.answerMissedDays}
        onAnswerMissedDays={rowActions.setAnswerMissedDays}
        onClose={rowActions.close}
        onConfirm={rowActions.confirm}
      />
    </>
  );
}

/**
 * The getting-started card, from onboarding on until hidden (automations.md › Getting
 * started card) — hidden per account, and back from the You menu (#31, #33). Whether onboarding
 * is finished is magnozy-be's answer: a sign-out wipes the wizard's own store. Its steps read
 * magnozy-be's onboarding checklist; a personal organization has none, so the card stays hidden
 * there.
 */
function GettingStartedSlot({
  accountId,
  live,
  answering,
  onStep,
}: {
  accountId: string;
  live: boolean;
  answering: GettingStartedAnswering;
  onStep: (step: GettingStartedStep) => void;
}) {
  const onboarded = useMeContext().data?.user.onboardingCompleted === true;
  const hidden = useGettingStartedHidden(accountId);
  const setHidden = useGettingStartedStore((state) => state.setHidden);
  // Hidden until the checklist answers (a personal organization would flash it); a failed
  // read falls back to what the page knows — the card is a nudge, not a record.
  const checklist = useAppQuery({
    queryKey: automationKeys.checklist(accountId),
    queryFn: getOnboardingChecklist,
    enabled: onboarded && !hidden,
    notifyOnError: false,
  });
  if (!onboarded || hidden || checklist.isPending || checklist.data === null) return null;
  return (
    <GettingStartedCard
      connected={checklist.data?.accountConnected ?? true}
      live={checklist.data?.firstAutomationLive ?? live}
      answering={answering}
      inbox={checklist.data?.firstInboxReply ?? false}
      onStep={onStep}
      onHide={() => setHidden(accountId, true)}
    />
  );
}

function GettingStartedCard({
  connected,
  live,
  answering,
  inbox,
  onStep,
  onHide,
}: {
  connected: boolean;
  live: boolean;
  answering: GettingStartedAnswering;
  inbox: boolean;
  onStep: (step: GettingStartedStep) => void;
  onHide: () => void;
}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const setLanding = useOnboardingStore((state) => state.setLanding);
  const members = useMembers();
  return (
    <GettingStarted
      done={{
        connect: connected,
        live,
        inbox,
        invite: members.rows.length > 1,
      }}
      answering={answering}
      onStep={onStep}
      onTour={() => setLanding({ kind: 'welcome' })}
      onHide={() => {
        onHide();
        notify.info(t(KEYS.gettingStarted.hidden));
      }}
    />
  );
}
