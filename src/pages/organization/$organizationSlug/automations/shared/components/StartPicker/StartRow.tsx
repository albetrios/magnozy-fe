import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import { ChevronRight } from '@/shared/icons/index.ts';

import type { PlanLockableFeature } from '../../plan-locks.ts';
import { isUntestedTrigger, placeFill, type StartOption } from '../../start-catalog.ts';
import {
  AUTOMATIONS_NS,
  ROW_RISE_DELAYS,
  START_PICKER_KEYS as KEYS,
  START_PICKER_TEST_IDS as IDS,
} from './start-picker.constants.ts';

/** Props for one start option row in the start picker. */
export interface StartRowProps {
  option: StartOption;
  index: number;
  /** The parts the plan leaves off; the row says which plan its own switched-on part needs. */
  locks?: ReadonlySet<PlanLockableFeature>;
  onPick: (option: StartOption) => void;
}

/**
 * One way to start (new-automation.md › Data display): sticker in the place colour (tilted
 * −5° / 4° by row), title (+ "Most used"), the path joined by arrows, a chevron that slides on
 * hover. The whole row is one button. A way to start still waiting on Meta stays in its place,
 * muted, with "Coming soon" and why in place of its path; it picks nothing (bug 49). A ready-made
 * one whose paid step the plan lacks says "Creator plan" and still opens (AU-L3).
 */
export function StartRow({ option, index, locks, onPick }: StartRowProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const Icon = option.icon;
  const title = t(KEYS.rowTitle(option.id));
  const steps = t(KEYS.rowPath(option.id)).split(' → ');
  const waiting = isUntestedTrigger(option.seed.trigger);
  const needsPlan = option.seed.email && locks?.has('email_ask') === true;
  return (
    <button
      type="button"
      data-start-row=""
      data-slot="start-row"
      data-testid={IDS.row(option.id)}
      aria-disabled={waiting || undefined}
      onClick={() => {
        if (!waiting) onPick(option);
      }}
      className={cn(
        'group/start bg-card flex min-h-15.5 w-full items-center gap-3.25 rounded-2xl border px-3 py-2 text-start transition-colors duration-150 max-md:min-h-16 max-md:py-2.5',
        'focus-visible:border-foreground focus-visible:bg-muted outline-none',
        waiting
          ? 'cursor-not-allowed opacity-60'
          : 'hover:border-foreground hover:bg-muted',
        'motion-safe:animate-rise motion-safe:[animation-fill-mode:backwards]',
        ROW_RISE_DELAYS[Math.min(index, ROW_RISE_DELAYS.length - 1)],
      )}
    >
      <span
        aria-hidden
        className={cn(
          'flex size-8 flex-none items-center justify-center rounded-md',
          index % 2 === 0 ? '-rotate-5' : 'rotate-4',
          // The prototype's stickers carry the ink (#1E1730) on the full pastel, never a tinted glyph.
          'text-hard',
          option.tone ? TONE_CLASSES[option.tone].bg : placeFill(option.place).bg,
        )}
      >
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.75">
        <span className="flex flex-wrap items-center gap-2 text-[0.9375rem] leading-tight font-bold">
          {title}
          {option.top ? (
            <span
              data-slot="pill"
              className="bg-tone-butter text-tone-butter-foreground rounded-full px-2 font-mono text-[0.59375rem] leading-4.5 font-medium tracking-[.06em] uppercase"
            >
              {t(KEYS.top)}
            </span>
          ) : null}
          {needsPlan ? (
            <span
              data-slot="pill"
              className="bg-tone-lavender text-tone-lavender-foreground rounded-full px-2 font-mono text-[0.59375rem] leading-4.5 font-medium tracking-[.06em] uppercase"
            >
              {t(KEYS.creatorPlan)}
            </span>
          ) : null}
          {waiting ? (
            <span
              data-slot="pill"
              className="bg-tone-butter text-tone-butter-foreground rounded-full px-2 font-mono text-[0.59375rem] leading-4.5 font-medium tracking-[.06em] uppercase"
            >
              {t(KEYS.comingSoon)}
            </span>
          ) : null}
        </span>
        <span className="text-muted-foreground text-[0.78125rem] leading-snug">
          {waiting ? t(KEYS.notReady) : null}
          {(waiting ? [] : steps).map((step, stepIndex) => (
            <span key={step}>
              {stepIndex > 0 ? (
                <span aria-hidden className="text-muted-foreground/60 mx-1.75">
                  →
                </span>
              ) : null}
              {step}
            </span>
          ))}
          {/* What it does, after what the row shows: the name keeps the shown words (WCAG 2.5.3). */}
          <span className="sr-only">
            {' · '}
            {t(KEYS.rowShort(option.id))}
          </span>
        </span>
      </span>
      {waiting ? null : (
        <ChevronRight
          aria-hidden
          className="text-muted-foreground/60 group-hover/start:text-foreground size-4 flex-none transition-transform duration-150 group-hover/start:translate-x-0.75 rtl:-scale-x-100 rtl:group-hover/start:-translate-x-0.75"
        />
      )}
    </button>
  );
}
