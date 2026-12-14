import { ERRORS_KEYS } from '@/lib/i18n/errors.constants.ts';
import type { AppIcon } from '@/shared/icons/index.ts';
import { AlertCircle, Compass, Lock, PauseGlyph } from '@/shared/icons/index.ts';

/** The four moods of the status layout (launch D4; prototype `STATUS`, H:8039–8044). */
export type StatusMoodName = 'notFound' | 'noAccess' | 'error' | 'paused';

interface StatusMoodSpec {
  icon: AppIcon;
  /** The pastel of the "You asked" bubble and the reply's icon tile — literal classes for Tailwind. */
  tone: string;
  keys: {
    ghost: string;
    ask: string;
    title: string;
    body: string;
  };
}

/**
 * Each mood's icon, pastel and copy: 404 lilac + compass, 403 butter + lock,
 * the error blush + circle-alert (the prototype's `alert`, X2), paused mint + pause.
 * Titles are the md's — the prototype renders "Profile" by a key collision (R19, F3).
 */
export const STATUS_MOODS: Record<StatusMoodName, StatusMoodSpec> = {
  notFound: {
    icon: Compass,
    tone: 'bg-tone-lavender text-tone-lavender-foreground',
    keys: ERRORS_KEYS.status.notFound,
  },
  noAccess: {
    icon: Lock,
    tone: 'bg-tone-butter text-tone-butter-foreground',
    keys: ERRORS_KEYS.status.noAccess,
  },
  error: {
    icon: AlertCircle,
    tone: 'bg-tone-blush text-tone-blush-foreground',
    keys: ERRORS_KEYS.status.error,
  },
  paused: {
    icon: PauseGlyph,
    tone: 'bg-tone-mint text-tone-mint-foreground',
    keys: ERRORS_KEYS.status.paused,
  },
};
