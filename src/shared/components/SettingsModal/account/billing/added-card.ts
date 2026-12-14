import type { BillingPaymentMethod } from '@/shared/api/billing-contracts.ts';

/**
 * The card a finished setup added — the one not on file before, or the only card on
 * file (a Stripe redirect return reloads the page, so there is no "before").
 */
export function addedCard(
  before: readonly BillingPaymentMethod[] | undefined,
  after: readonly BillingPaymentMethod[] | undefined,
): BillingPaymentMethod | null {
  if (!after?.length) return null;
  const known = new Set((before ?? []).map((method) => method.id));
  const fresh = after.filter((method) => !known.has(method.id));
  if (fresh.length === 1) return fresh[0] ?? null;
  return after.length === 1 ? (after[0] ?? null) : null;
}
