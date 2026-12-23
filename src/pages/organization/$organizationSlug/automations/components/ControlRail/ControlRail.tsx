import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useSearchDraft } from '@/shared/hooks/useSearchDraft/index.ts';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  HeartPulse,
  Plus,
  Search,
  X,
} from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { StatusCounts } from '../../automations.model.ts';
import {
  HEALTH_FILTERS,
  type HealthFilter,
  SORT_VALUES,
  type SortValue,
  STATUS_FILTERS,
  type StatusFilter,
} from '../../automations.search.ts';

/** The status chip's count — a shimmering stub while the list loads, never a false "0". */
function StatusCount({ count, loading }: { count: number; loading: boolean }) {
  if (!loading) return count;
  return (
    <span
      aria-hidden
      data-slot="pill"
      className="bg-muted-foreground/25 my-1.5 block h-2 w-2.5 rounded-full motion-safe:animate-pulse"
    />
  );
}

/**
 * Props for the automations control rail: the filter, sort and search values, status
 * counts and the caller's create access.
 */
export interface ControlRailProps {
  status: StatusFilter | undefined;
  health: HealthFilter | undefined;
  sort: SortValue;
  query: string;
  counts: StatusCounts;
  /** The list is still loading: the status count is unknown, so its pill shows a skeleton. */
  loading?: boolean;
  /** Some automation has an open problem — the health control shows a red dot while on Any. */
  hasProblems: boolean;
  /** Owner / Admin / Editor: the rail carries "New automation". */
  canCreate: boolean;
  onStatus: (value: StatusFilter | undefined) => void;
  onHealth: (value: HealthFilter | undefined) => void;
  onSort: (value: SortValue) => void;
  onQuery: (value: string) => void;
  onNew: () => void;
}

/**
 * Each status's look in the control and its menu (H:1950 status menu): the dot, the count
 * pill, and the control's fill once that status is picked.
 */
const STATUS_LOOK: Record<
  StatusFilter | 'all',
  { dot: string; pill: string; on: string }
> = {
  all: {
    dot: 'border-[1.5px] border-tone-lavender-foreground',
    pill: 'bg-tone-lavender text-tone-lavender-foreground',
    on: 'bg-tone-lavender text-tone-lavender-foreground',
  },
  live: {
    dot: 'bg-success',
    pill: 'bg-tone-mint text-tone-mint-foreground',
    on: 'bg-tone-mint text-tone-mint-foreground',
  },
  notAnswering: {
    dot: 'border-[1.5px] border-current',
    pill: 'bg-muted text-muted-foreground',
    on: 'bg-muted text-foreground',
  },
  paused: {
    dot: 'bg-tone-butter-dot',
    pill: 'bg-tone-butter text-tone-butter-foreground',
    on: 'bg-tone-butter text-tone-butter-foreground',
  },
  draft: {
    dot: 'border-[1.5px] border-foreground',
    pill: 'bg-tone-blush text-tone-blush-foreground',
    on: 'bg-tone-blush text-tone-blush-foreground',
  },
  stopped: {
    dot: 'bg-destructive',
    pill: 'bg-tone-sky text-tone-sky-foreground',
    on: 'bg-tone-sky text-tone-sky-foreground',
  },
};

/**
 * The list's control rail (automations.md › Control rail, H:1950): status dropdown with
 * counts and a clear ×, the health and sort icon-selects (44×44, a native select inside), the
 * search, and "New automation" (butter CTA with the hard shadow). Every value lives in the URL.
 * On phones the search takes the row and the CTA leaves for the dock "+".
 */
export function ControlRail(props: ControlRailProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const { status, health, sort, query, counts, hasProblems, canCreate, loading } = props;
  const statusLabel = t(KEYS.rail.status(status ?? 'all'));
  const healthLabel = t(KEYS.rail.health(health ?? 'any'));
  const sortLabel = t(KEYS.rail.sort(sort));
  // The list filters on the client, so every keystroke counts at once.
  const search = useSearchDraft({ value: query, onSearch: props.onQuery, settleMs: 0 });
  const healthDot = healthDotOf(health, hasProblems);
  // Every status stays listed, zero counts included (H:1950 — "Paused 0", "Stopped").
  const statusRows = STATUS_FILTERS;

  return (
    <div className="-mx-2 my-2.5 flex flex-wrap items-center gap-3 p-2 max-sm:gap-2">
      <div
        data-on={status ? '1' : '0'}
        data-slot="filter"
        className={cn(
          'flex h-11 min-w-33 items-center rounded-md border shadow-(--elevation-control) transition-colors duration-180 max-sm:min-w-28',
          status
            ? cn(STATUS_LOOK[status].on, 'border-foreground border-[1.5px] shadow-none')
            : 'bg-card',
        )}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              data-testid={IDS.statusFilter}
              data-slot="filter-trigger"
              className={cn(
                'flex h-full flex-1 items-center gap-2 rounded-md bg-transparent ps-3.5 pe-2.5 text-[0.84375rem] font-semibold whitespace-nowrap active:scale-97 data-[state=open]:[&_svg]:rotate-180',
                status ? 'pe-1 font-bold' : 'hover:bg-accent/60',
              )}
            >
              <span
                aria-hidden
                data-slot="pill"
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  STATUS_LOOK[status ?? 'all'].dot,
                )}
              />
              <span>{statusLabel}</span>{' '}
              <span
                data-slot="pill"
                className={cn(
                  'bg-card/70 rounded-full px-2 font-mono text-[0.71875rem] leading-5 font-semibold',
                  !status && STATUS_LOOK.all.pill,
                )}
              >
                <StatusCount count={counts[status ?? 'all']} loading={loading === true} />
              </span>
              {/* Named by what it shows, then what it does (WCAG 2.5.3). */}
              <span className="sr-only">
                {' · '}
                {t(KEYS.rail.statusMenu)}
              </span>
              <ChevronDown
                aria-hidden
                className="ms-auto size-3.5 transition-transform"
              />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="start"
            aria-label={t(KEYS.rail.statusMenu)}
            className="w-52.5 rounded-2xl p-1.5"
          >
            <DropdownMenuRadioGroup
              value={status ?? 'all'}
              onValueChange={(value) =>
                props.onStatus(STATUS_FILTERS.find((filter) => filter === value))
              }
            >
              {(['all', ...statusRows] as const).map((value) => (
                <DropdownMenuRadioItem
                  key={value}
                  value={value}
                  data-testid={IDS.statusOption(value)}
                  className="group/status data-[state=checked]:border-primary data-[state=checked]:bg-tone-lavender/40 min-h-9.5 gap-2.5 rounded-xl border border-transparent ps-3 pe-2.5 text-[0.84375rem] font-medium [&>span:first-child]:hidden"
                >
                  <span
                    aria-hidden
                    data-slot="pill"
                    className={cn('size-2 shrink-0 rounded-full', STATUS_LOOK[value].dot)}
                  />
                  <span className="flex-1">{t(KEYS.rail.status(value))}</span>
                  <span
                    data-slot="pill"
                    className={cn(
                      'min-w-5.5 rounded-full px-1.5 text-center font-mono text-[0.71875rem] leading-5 font-semibold',
                      STATUS_LOOK[value].pill,
                    )}
                  >
                    {counts[value]}
                  </span>
                  <Check
                    aria-hidden
                    className="size-3.5 opacity-0 group-data-[state=checked]/status:opacity-100"
                  />
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        {status ? (
          <button
            type="button"
            data-testid={IDS.statusClear}
            data-slot="icon-button"
            aria-label={t(KEYS.rail.showAll)}
            title={t(KEYS.rail.showAll)}
            onClick={() => props.onStatus(undefined)}
            className="bg-card/60 hover:bg-card/90 me-2 flex size-7 items-center justify-center rounded-lg"
          >
            <X aria-hidden className="size-4" />
          </button>
        ) : null}
      </div>

      <IconSelect
        testId={IDS.healthFilter}
        icon={<HeartPulse aria-hidden className="size-4.25" />}
        label={t(KEYS.rail.healthAria, { value: healthLabel })}
        tip={t(healthDot === 'alert' ? KEYS.rail.healthTipAlert : KEYS.rail.healthTip, {
          value: healthLabel,
        })}
        dot={healthDot}
        valueLabel={health ? healthLabel : undefined}
        value={health ?? 'any'}
        options={(['any', ...HEALTH_FILTERS] as const).map((value) => ({
          value,
          label: t(KEYS.rail.health(value)),
        }))}
        onChange={(value) =>
          props.onHealth(HEALTH_FILTERS.find((filter) => filter === value))
        }
      />
      <IconSelect
        testId={IDS.sort}
        icon={<ArrowUpDown aria-hidden className="size-4.25" />}
        label={t(KEYS.rail.sortAria, { value: sortLabel })}
        tip={t(KEYS.rail.sortTip, { value: sortLabel })}
        dot={sort === 'newest' ? 'off' : 'on'}
        valueLabel={sort === 'newest' ? undefined : sortLabel}
        value={sort}
        options={SORT_VALUES.map((value) => ({ value, label: t(KEYS.rail.sort(value)) }))}
        onChange={(value) =>
          props.onSort(SORT_VALUES.find((item) => item === value) ?? 'newest')
        }
      />

      <div className="relative ms-auto min-w-47.5 flex-[0_1_18.75rem] max-md:order-first max-md:ms-0 max-md:flex-[1_1_100%]">
        <Search
          aria-hidden
          className="text-muted-foreground pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2"
        />
        <input
          type="search"
          value={search.draft}
          onChange={(event) => search.type(event.target.value)}
          placeholder={t(KEYS.rail.search)}
          aria-label={t(KEYS.rail.search)}
          data-testid={IDS.search}
          data-slot="input"
          maxLength={100}
          className="bg-card border-border focus-visible:border-primary min-h-11 w-full rounded-md border py-2 ps-8 pe-3 text-sm outline-none"
        />
      </div>

      {canCreate ? (
        <button
          type="button"
          onClick={props.onNew}
          data-testid={IDS.new}
          data-slot="button"
          className="bg-tone-butter border-hard text-tone-butter-foreground focus-visible:outline-link inline-flex min-h-11 shrink-0 items-center gap-1.75 rounded-md border-[1.5px] px-3 text-sm font-bold whitespace-nowrap shadow-(--elevation-hard) focus-visible:outline-2 focus-visible:outline-offset-3 max-md:hidden"
        >
          <Plus aria-hidden className="size-4.25" />
          {t(KEYS.rail.new)}
        </button>
      ) : null}
    </div>
  );
}

/** Pure: the health control's dot — lilac when set, red when problems wait under Any. */
function healthDotOf(
  health: HealthFilter | undefined,
  hasProblems: boolean,
): IconSelectDot {
  if (health) return 'on';
  return hasProblems ? 'alert' : 'off';
}

type IconSelectDot = 'on' | 'off' | 'alert';

function IconSelect({
  testId,
  icon,
  label,
  tip,
  dot,
  valueLabel,
  value,
  options,
  onChange,
}: {
  testId: string;
  icon: ReactNode;
  label: string;
  tip: string;
  dot: IconSelectDot;
  /** The picked value, printed beside the icon once it differs from the default (H:1944). */
  valueLabel?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <div
      title={tip}
      data-dot={dot}
      data-slot="icon-select"
      className={cn(
        'relative inline-flex h-11 flex-none cursor-pointer items-center justify-center rounded-md border',
        valueLabel ? 'gap-1.5 px-3' : 'w-11',
        'shadow-(--elevation-control) transition-colors duration-180 active:scale-95',
        'has-[select:focus-visible]:ring-ring/40 has-[select:focus-visible]:ring-3',
        dot === 'on'
          ? 'bg-tone-lavender text-tone-lavender-foreground border-transparent'
          : 'bg-card text-foreground hover:bg-foreground/8',
        dot === 'alert' &&
          'before:bg-destructive before:ring-card before:absolute before:end-2.25 before:top-2.25 before:size-2 before:rounded-full before:ring-2',
      )}
    >
      {icon}
      {valueLabel ? (
        <span aria-hidden className="text-[0.84375rem] font-bold whitespace-nowrap">
          {valueLabel}
        </span>
      ) : null}
      <select
        data-testid={testId}
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
