import type { TFunction } from 'i18next';

import type { BillingPaymentMethod } from '@/shared/api/billing-contracts.ts';
import {
  SETTINGS_KEYS,
  type SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';

const PM = SETTINGS_KEYS.panels.billing.paymentMethods;

/** "Visa ending 4242" — the brand as a word, never shouted (md:settings-billing.md "pm.card"). */
export function cardName(
  method: Pick<BillingPaymentMethod, 'brand' | 'last4'>,
  t: TFunction<typeof SETTINGS_NS>,
): string {
  const brand = method.brand
    ? method.brand.charAt(0).toUpperCase() + method.brand.slice(1)
    : t(PM.cardFallback);
  return t(PM.cardLabel, { brand, last4: method.last4 });
}
