import { SETTINGS_KEYS } from '@/shared/components/SettingsModal/settings.constants.ts';

const K = SETTINGS_KEYS.panels.integrations.page;

/** The drop's expiry chips (H:7778): label key and days (`null` = never). */
export const EXPIRY_CHOICES = [
  { id: 'never', label: K.never, days: null },
  { id: 'month', label: K.days30, days: 30 },
  { id: 'quarter', label: K.days90, days: 90 },
  { id: 'year', label: K.year, days: 365 },
] as const;
export type ExpiryChoice = (typeof EXPIRY_CHOICES)[number]['id'];

export function expiryDays(choice: ExpiryChoice): number | null {
  return EXPIRY_CHOICES.find((entry) => entry.id === choice)?.days ?? null;
}

/** Keys oldest first (D-settings K5). */
export function oldestFirst<T extends { createdAt: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
