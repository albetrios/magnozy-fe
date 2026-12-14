import { describe, expect, it } from 'vitest';

import type { BillingPaymentMethod } from '@/shared/api/billing-contracts.ts';

import { addedCard } from './added-card.ts';

function card(id: string, last4: string): BillingPaymentMethod {
  return { id, brand: 'visa', last4, expMonth: 8, expYear: 2028, isDefault: false };
}

describe('addedCard', () => {
  it('picks the one card that was not on file before', () => {
    const before = [card('pm_1', '1111')];
    expect(addedCard(before, [...before, card('pm_2', '4242')])?.id).toBe('pm_2');
  });

  it('picks the only card on file when nothing was known before (a Stripe return)', () => {
    expect(addedCard(undefined, [card('pm_1', '4242')])?.last4).toBe('4242');
  });

  it('names no card when it cannot tell which one is new', () => {
    expect(addedCard(undefined, [card('pm_1', '1111'), card('pm_2', '4242')])).toBeNull();
    expect(addedCard([card('pm_1', '1111')], [])).toBeNull();
  });
});
