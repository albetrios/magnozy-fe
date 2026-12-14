import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import type { BillingPlan, BillingSubscription } from '@/shared/api/billing-contracts.ts';
import {
  SettingsTag,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Check } from '@/shared/icons/index.ts';

import { BILLING_PLAN_NS } from './billing-plan.constants.ts';
import { wholeAmountOptions } from './plan-comparison.ts';
import { highlightLabel, planTagline } from './plan-labels.ts';
import {
  type OptionStatus,
  optionStatus,
  type PlanOption,
  planOptions,
  planSticker,
  type PlanTag,
  planTagIcon,
  planTags,
} from './plan-rows.ts';

const B = SETTINGS_KEYS.panels.billing.page;
const BILLING_KEYS = SETTINGS_KEYS.panels.billing;

/** Props of {@link BillingPlanRows}. */
export interface BillingPlanRowsProps {
  /** Active plans, cheapest first. */
  sorted: readonly BillingPlan[];
  current: BillingPlan | null;
  subscription: BillingSubscription | null;
  /** A member who may not manage billing reads the prices; the buttons stay off. */
  canManage: boolean;
  /** The option whose move is running (its button waits). */
  pending: PlanOption | null;
  onPick: (plan: BillingPlan, option: PlanOption) => void;
}

/** The option's sub-line, "Upgrade · a month, yearly · save 20%" (md:settings-billing.md "Meta line"). */
function useOptionSub() {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  return (plan: BillingPlan, option: PlanOption, status: OptionStatus): string => {
    const day = (iso: string) => formatDate(iso, { day: 'numeric', month: 'short' });
    if (status.kind === 'current') return t(BILLING_KEYS.currentPlan);
    if (status.kind === 'ending') return t(B.optEnding, { date: day(status.date) });
    if (status.kind === 'starting') return t(B.optStarting, { date: day(status.date) });
    let sub: string;
    if (plan.priceMonthly <= 0) sub = t(B.optFree);
    else if (option.cycle === 'monthly') sub = t(B.optMonth);
    else if (option.savingsPercent !== null) {
      sub = t(B.optYear, { percent: option.savingsPercent });
    } else sub = t(B.optYearPlain);
    return t(status.kind === 'upgrade' ? B.optUpgrade : B.optChoose, { sub });
  };
}

/** A tag's key: one "everything in" and one seats tag at most, and each feature once. */
function tagKey(tag: PlanTag): string {
  return tag.kind === 'feature' ? `feature-${tag.label}` : tag.kind;
}

function TagLabel({ tag }: { tag: PlanTag }) {
  const { t } = useTranslation(SETTINGS_NS);
  const { t: tPlan } = useTranslation(BILLING_PLAN_NS);
  const { formatNumber, formatDate } = useLocaleFormat();
  if (tag.kind === 'everythingIn') return t(B.tagEverythingIn, { plan: tag.plan });
  if (tag.kind === 'seats') {
    return highlightLabel({ kind: 'seats', seats: tag.seats }, tPlan, {
      formatNumber,
      formatDate,
    });
  }
  return tPlan(tag.label);
}

/** One plan as the design's row: sticker, name (+ "Current plan"), tagline, tags, prices. */
function PlanRow({
  plan,
  rank,
  sorted,
  current,
  subscription,
  canManage,
  pending,
  onPick,
}: Omit<BillingPlanRowsProps, 'sorted'> & {
  plan: BillingPlan;
  rank: number;
  sorted: readonly BillingPlan[];
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { t: tPlan } = useTranslation(BILLING_PLAN_NS);
  const format = useLocaleFormat();
  const optionSub = useOptionSub();
  const sticker = planSticker(rank);
  const Icon = sticker.icon;
  const isCurrent = current?.id === plan.id;
  const tags = planTags(sorted, rank);
  return (
    <li
      data-slot="card"
      className={cn(
        'bg-card flex flex-wrap items-center gap-x-5.5 gap-y-4 rounded-3xl border-[1.5px] px-5.5 py-5 max-md:rounded-2xl max-md:px-4 max-md:py-3',
        isCurrent ? 'border-foreground' : 'border-border',
      )}
      data-testid={`billing-plan-row-${plan.id}`}
      data-current={isCurrent || undefined}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-flex size-14 shrink-0 items-center justify-center rounded-2xl max-md:size-10.5 max-md:rounded-xl',
          rank % 2 === 0 ? '-rotate-5' : 'rotate-4',
          settingsTileTone(sticker.tone),
        )}
      >
        <Icon className="size-6 max-md:size-5" />
      </span>
      <div className="min-w-0 flex-[1_1_16rem]">
        <h3 className="flex flex-wrap items-center gap-2">
          <span
            dir="auto"
            className="font-heading text-base leading-tight font-extrabold tracking-[-0.02em]"
          >
            {plan.name}
          </span>
          {isCurrent ? (
            <span
              data-slot="pill"
              className="bg-success-tint text-success-strong rounded-full px-2 text-[0.71875rem] leading-4.5 font-bold"
              data-testid="billing-plan-current"
            >
              {t(BILLING_KEYS.currentPlan)}
            </span>
          ) : null}
        </h3>
        <p className="text-muted-foreground mt-1 text-[0.875rem] text-pretty">
          {planTagline({ plan, t: tPlan, format })}
        </p>
        {tags.length > 0 ? (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <li key={tagKey(tag)}>
                <SettingsTag icon={planTagIcon(tag)}>
                  <TagLabel tag={tag} />
                </SettingsTag>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <fieldset
        aria-label={t(B.pricesLabel, { plan: plan.name })}
        className="m-0 flex min-w-auto flex-wrap gap-2.5 border-0 p-0 max-md:w-full"
      >
        {planOptions(plan).map((option) => {
          const status = optionStatus({ plan, option, current, subscription });
          const selected = status.kind === 'current' || status.kind === 'ending';
          const price = format.formatCurrency(
            option.monthlyCents,
            plan.currency,
            wholeAmountOptions(option.monthlyCents),
          );
          const sub = optionSub(plan, option, status);
          const busy = pending?.planId === plan.id && pending.cycle === option.cycle;
          return (
            <button
              key={option.cycle}
              type="button"
              aria-pressed={selected}
              aria-busy={busy || undefined}
              disabled={!canManage || pending !== null}
              onClick={() => onPick(plan, option)}
              data-testid={`billing-plan-option-${plan.id}-${option.cycle}`}
              className={cn(
                'focus-visible:outline-primary flex min-h-16.5 min-w-41 flex-col items-start justify-center rounded-2xl border px-4 py-2 text-start transition-[border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-default max-md:min-h-13 max-md:min-w-0 max-md:flex-[1_1_8.125rem]',
                selected
                  ? // The design's current price: lilac fill, purple edge and ink.
                    'border-accent-foreground bg-accent text-accent-foreground cursor-default'
                  : 'border-border enabled:hover:border-foreground',
                busy && 'opacity-70',
              )}
            >
              <span className="sr-only">{t(B.optionLabel, { plan: plan.name })}</span>{' '}
              <span className="font-heading flex items-center gap-1.5 text-[1.0625rem] leading-tight font-extrabold tabular-nums">
                {price}
                {selected ? <Check aria-hidden className="size-4.25" /> : null}
              </span>{' '}
              {/* One line from md; on a 375px phone the yearly line wraps inside its chip. */}
              <span className="max-w-full text-xs font-semibold text-pretty opacity-80 md:whitespace-nowrap">
                {sub}
              </span>
            </button>
          );
        })}
      </fieldset>
    </li>
  );
}

/**
 * "Change plan" (md:settings-billing.md "Plans"): every plan as a row with its sticker, tagline
 * and feature tags, and each price — monthly and yearly — as its own button. Pressing one opens
 * the confirm; the one in force is marked. Prices are in the workspace's currency.
 */
export function BillingPlanRows(props: BillingPlanRowsProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const currency = props.sorted[0]?.currency.toUpperCase();
  return (
    <section aria-labelledby="billing-plans-title" data-testid="billing-plans">
      <h2
        id="billing-plans-title"
        className="font-heading text-base leading-tight font-extrabold tracking-[-0.02em]"
      >
        {t(B.plansTitle)}
      </h2>
      <p className="text-muted-foreground mt-0.75 text-[0.84375rem]">{t(B.plansSub)}</p>
      <ul className="mt-4 flex flex-col gap-3">
        {props.sorted.map((plan, rank) => (
          <PlanRow key={plan.id} {...props} plan={plan} rank={rank} />
        ))}
      </ul>
      {currency ? (
        <p
          className="text-muted-foreground mt-3 text-xs"
          data-testid="billing-price-note"
        >
          {t(B.priceNote, { currency })}
        </p>
      ) : null}
    </section>
  );
}
