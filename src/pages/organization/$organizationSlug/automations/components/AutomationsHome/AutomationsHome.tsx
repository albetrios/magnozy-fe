import { useNavigate, useSearch } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { ChannelAccount } from '@/shared/api/channel-accounts-contracts.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import {
  emptyReason,
  filterRows,
  heroNumbers,
  SERVER_SORT,
  statusCounts,
} from '../../automations.model.ts';
import {
  type AutomationsSearch,
  validateAutomationsSearch,
} from '../../automations.search.ts';
import { useProblemFix } from '../../hooks/useProblemFix/index.ts';
import { type RowActionsAccess, useRowActions } from '../../hooks/useRowActions/index.ts';
import {
  automationKeys,
  listAutomations,
  listHealthProblems,
} from '../../shared/automation-api.ts';
import { automationHrefs } from '../../shared/automation-hrefs.ts';
import { AutomationRow } from '../AutomationRow/index.ts';
import { AutomationsHero } from '../AutomationsHero/index.ts';
import { ControlRail } from '../ControlRail/index.ts';
import { ListState } from '../ListState/index.ts';
import { ProblemsBanner } from '../ProblemsBanner/index.ts';
import { StatusConfirm } from '../StatusConfirm/index.ts';

/** Swipe rows below the wide-row breakpoint on touch screens (automations.md › Card rows ≤999). */
const SWIPE_QUERY = '(max-width: 62.4375rem) and (pointer: coarse)';

/** The list query's status as the list's state. */
const LIST_STATE = { pending: 'loading', error: 'error', success: 'ready' } as const;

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
 * is the server's. Every control value lives in the URL.
 */
export function AutomationsHome({ account, base, access }: AutomationsHomeProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const navigate = useNavigate();
  const search = validateAutomationsSearch(useSearch({ strict: false }));
  const sort = search.sort ?? 'newest';
  const swipe = useMediaQuery(SWIPE_QUERY, false);
  const [problemsHidden, setProblemsHidden] = useState(false);

  const list = useAppQuery({
    queryKey: automationKeys.list(account.id, SERVER_SORT[sort]),
    queryFn: () => listAutomations(account.id, SERVER_SORT[sort]),
    notifyOnError: false,
  });
  const problemsQuery = useAppQuery({
    queryKey: automationKeys.problems(account.id),
    queryFn: () => listHealthProblems(account.id),
    notifyOnError: false,
  });

  const rows = list.data ?? [];
  const problems = problemsQuery.data ?? [];
  const counts = statusCounts(rows);
  const hero = heroNumbers(rows);
  const shown = filterRows(rows, search);
  const empty = emptyReason(rows.length, shown.length, search);

  const go = (href: string) => void navigate({ href });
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
    isFirstLive: hero.live === 0 && counts.paused === 0,
    openRow,
  });
  const problemFix = useProblemFix({
    onReconnect: () => go(automationHrefs.connect(base)),
    onOpen: (id) => openRow({ id }),
    onRetried: () => void problemsQuery.refetch(),
  });

  return (
    <>
      <AutomationsHero live={hero.live} runs={hero.runs} handle={account.handle} />
      {problemsHidden ? null : (
        <ProblemsBanner
          problems={problems}
          handle={account.handle}
          canFix={access.canWrite}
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
      >
        <ul data-testid={IDS.list} className="flex flex-col gap-3">
          {shown.map((row, index) => (
            <li key={row.id}>
              <AutomationRow
                row={row}
                index={index}
                swipe={swipe}
                onOpen={() => openRow(row)}
                onToggle={() => rowActions.askToggle(row)}
                onDuplicate={() => rowActions.duplicate(row)}
                onDelete={() => rowActions.askDelete(row)}
              />
            </li>
          ))}
        </ul>
      </ListState>
      <StatusConfirm
        pending={rowActions.pending}
        keepFollowUps={rowActions.keepFollowUps}
        onKeepFollowUps={rowActions.setKeepFollowUps}
        onClose={rowActions.close}
        onConfirm={rowActions.confirm}
      />
    </>
  );
}
