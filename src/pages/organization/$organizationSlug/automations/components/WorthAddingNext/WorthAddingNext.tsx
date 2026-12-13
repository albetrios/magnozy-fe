import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { TONE_CLASSES } from '@/shared/app/app-tones.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { TriggerType } from '../../shared/automation-contracts.ts';
import { triggerLook } from '../../shared/trigger-catalog.ts';

/** Props for the ideas row: the ways to start to suggest, the handle and the pick handler. */
export interface WorthAddingNextProps {
  ideas: readonly TriggerType[];
  /** `@handle` the sub line names. */
  handle: string;
  onPick: (trigger: TriggerType) => void;
}

/** Sticker tilts, alternating as the prototype's (−5° / 4°). */
const TILTS = ['-rotate-5', 'rotate-4'] as const;

/**
 * "Worth adding next" (automations.md › Worth adding next, H:2031): a heading and sub, then up
 * to three dashed tiles — sticker, title, why — each opening a fresh draft of that way to
 * start. Three columns from `md`, one below. Nothing when there is nothing to suggest.
 */
export function WorthAddingNext({ ideas, handle, onPick }: WorthAddingNextProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  if (ideas.length === 0) return null;
  return (
    <section
      data-testid={IDS.ideas}
      aria-labelledby={IDS.ideas}
      className="mt-9.5 flex flex-col gap-3.5"
    >
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 ps-4">
        <h2
          id={IDS.ideas}
          className="font-heading text-lg leading-tight font-extrabold tracking-[-0.04em] md:text-[1.375rem]"
        >
          {t(KEYS.ideas.heading)}
        </h2>
        <span className="text-muted-foreground text-[0.84375rem]">
          {t(KEYS.ideas.sub, { handle })}
        </span>
      </div>
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {ideas.map((trigger, index) => {
          const { tone, icon: Icon } = triggerLook(trigger);
          return (
            <li key={trigger}>
              <button
                type="button"
                data-testid={IDS.idea(trigger)}
                onClick={() => onPick(trigger)}
                data-slot="card"
                className="bg-card/60 hover:border-foreground/40 hover:bg-card focus-visible:outline-link flex min-h-16 w-full items-center gap-3 rounded-2xl border border-dashed px-4 py-3 text-start transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <span
                  aria-hidden
                  className={cn(
                    'text-foreground flex size-9.5 flex-none items-center justify-center rounded-xl [&_svg]:size-4.5',
                    TONE_CLASSES[tone].bg,
                    TILTS[index % TILTS.length],
                  )}
                >
                  <Icon />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">
                    {t(KEYS.ideas.name(trigger))}
                  </span>
                  <span className="text-muted-foreground block text-[0.8125rem]">
                    {t(KEYS.ideas.why(trigger))}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
