import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { OctagonAlert } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
} from '../../../automations.constants.ts';
import type { DisplayStatus } from '../../automation-contracts.ts';

const PILL: Record<DisplayStatus, string> = {
  live: 'bg-success-tint text-success-strong',
  paused: 'bg-tone-butter text-tone-butter-foreground',
  draft: 'border border-foreground/15 bg-tone-lavender/70 text-foreground',
  stopped: 'bg-tone-blush text-tone-blush-foreground',
  accountPaused: 'bg-tone-butter text-tone-butter-foreground',
  datesEnded: 'bg-muted text-muted-foreground',
  notStarted: 'bg-tone-sky text-tone-sky-foreground',
};

const DOT: Record<Exclude<DisplayStatus, 'stopped'>, string> = {
  live: 'bg-success-strong motion-safe:animate-pulse',
  paused: 'bg-foreground',
  draft: 'border-[1.5px] border-foreground bg-transparent',
  accountPaused: 'bg-foreground',
  datesEnded: 'border-[1.5px] border-muted-foreground bg-transparent',
  notStarted: 'border-[1.5px] border-tone-sky-foreground bg-transparent',
};

/**
 * An automation's status pill (automations.md › Row anatomy): Live (pulsing dot — 1.8s in the
 * design, the theme's pulse here), Paused, Draft (outline, hollow dot) and Stopped (octagon);
 * a live one held back says why — Account paused, Dates ended or Not started (AU-L2, AU-S1).
 * The label carries the meaning; the dot is decorative (D21).
 */
export function StatusPill({
  status,
  className,
}: {
  status: DisplayStatus;
  className?: string;
}) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  return (
    <span
      data-slot="pill"
      data-status={status}
      className={cn(
        'inline-flex h-6.5 items-center gap-1.5 rounded-full px-2.5 text-xs font-bold whitespace-nowrap',
        PILL[status],
        className,
      )}
    >
      {status === 'stopped' ? (
        <OctagonAlert aria-hidden className="size-3.5" />
      ) : (
        <span aria-hidden className={cn('size-1.75 rounded-full', DOT[status])} />
      )}
      {t(KEYS.status(status))}
    </span>
  );
}
