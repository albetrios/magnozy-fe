import type { TFunction } from 'i18next';

import type { BillingPlan } from '@/shared/api/billing-contracts.ts';

import { BILLING_PLAN_KEYS } from './billing-plan.constants.ts';
import { planAudience, type PlanHighlight } from './plan-comparison.ts';

const PLAN_KEYS = BILLING_PLAN_KEYS.plan;

/** The two number and date formatters the labels need, from `useLocaleFormat`. */
export interface PlanLabelFormat {
  formatNumber: (value: number) => string;
  formatDate: (iso: string) => string;
}

/** The tagline: the plan's own description, else who it is for from its seats (`app` copy). */
export function planTagline({
  plan,
  t,
  format,
}: {
  plan: Pick<BillingPlan, 'description' | 'seatLimit'>;
  t: TFunction;
  format: PlanLabelFormat;
}): string {
  if (plan.description) return plan.description;
  const audience = planAudience(plan.seatLimit);
  if (audience.kind === 'solo') return t(PLAN_KEYS.audienceSolo);
  if (audience.kind === 'any') return t(PLAN_KEYS.audienceAny);
  return t(PLAN_KEYS.audienceTeam, { seats: format.formatNumber(audience.seats) });
}

/** "1 seat", "Up to 5 seats", "Unlimited seats" (`app` copy). */
function seatsLabel(seats: number | null, t: TFunction, format: PlanLabelFormat): string {
  if (seats === null) return t(PLAN_KEYS.seatsUnlimited);
  if (seats <= 1) return t(PLAN_KEYS.seatsOne);
  return t(PLAN_KEYS.seatsUpTo, { seats: format.formatNumber(seats) });
}

/** A billing date — a renewal, the day a plan ends — is a day: "14 Nov 2026", never a time. */
export const PLAN_DATE: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};

/** One checklist line: the seats, or a capability's name (with its value when it has one). */
export function highlightLabel(
  highlight: PlanHighlight,
  t: TFunction,
  format: PlanLabelFormat,
): string {
  if (highlight.kind === 'seats') return seatsLabel(highlight.seats, t, format);
  const label = t(highlight.feature.label);
  if (highlight.value.kind !== 'value') return label;
  const { value } = highlight.value;
  return `${label} · ${typeof value === 'number' ? format.formatNumber(value) : value}`;
}
