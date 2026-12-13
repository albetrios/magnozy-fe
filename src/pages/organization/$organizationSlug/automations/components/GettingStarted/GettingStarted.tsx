import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { Check, X } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';

/** The four first steps, in order (automations.md › Getting started card). */
const GETTING_STARTED_STEPS = ['connect', 'live', 'inbox', 'invite'] as const;
/** One step of the getting-started card. */
export type GettingStartedStep = (typeof GETTING_STARTED_STEPS)[number];

/** The bar's fill for 0–4 steps done — literal classes so Tailwind sees each. */
const BAR_WIDTH = ['w-0', 'w-1/4', 'w-1/2', 'w-3/4', 'w-full'] as const;

/** Props for the getting-started card: which steps are done, and its handlers. */
export interface GettingStartedProps {
  done: Readonly<Record<GettingStartedStep, boolean>>;
  onStep: (step: GettingStartedStep) => void;
  onTour: () => void;
  onHide: () => void;
}

/**
 * "Getting started" (automations.md › Getting started card): a mint check tile, "{n} of 4
 * done" with its bar, "Show me around" and ×, then the four steps — a green check when done, a
 * dashed ring while pending. A row of four from `md`, stacked below.
 */
export function GettingStarted({ done, onStep, onTour, onHide }: GettingStartedProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const count = GETTING_STARTED_STEPS.filter((step) => done[step]).length;
  return (
    <section
      data-testid={IDS.gettingStarted}
      aria-labelledby={IDS.gettingStarted}
      data-slot="card"
      className="bg-card border-foreground/80 mb-4 flex flex-col gap-3.5 rounded-3xl border-[1.5px] p-4"
    >
      {/* On a phone "Show me around" drops to its own full-width row under the title. */}
      <div className="flex flex-wrap items-center gap-3">
        <span
          aria-hidden
          className="bg-tone-mint text-foreground flex size-8 flex-none items-center justify-center rounded-lg"
        >
          <Check className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2
            id={IDS.gettingStarted}
            className="text-[0.9375rem] leading-tight font-bold"
          >
            {t(KEYS.gettingStarted.title)}
          </h2>
          <p className="text-muted-foreground font-mono text-[0.6875rem]">
            {t(KEYS.gettingStarted.count, {
              done: count,
              total: GETTING_STARTED_STEPS.length,
            })}
          </p>
        </div>
        <button
          type="button"
          data-testid={IDS.gettingStartedTour}
          onClick={onTour}
          data-slot="pill"
          className="hover:bg-foreground/8 min-h-9 rounded-full border px-3.5 text-[0.8125rem] font-semibold max-sm:order-last max-sm:min-h-10 max-sm:basis-full"
        >
          {t(KEYS.gettingStarted.tour)}
        </button>
        <button
          type="button"
          data-testid={IDS.gettingStartedHide}
          onClick={onHide}
          aria-label={t(KEYS.gettingStarted.hide)}
          title={t(KEYS.gettingStarted.hide)}
          data-slot="icon-button"
          className="text-muted-foreground hover:bg-foreground/8 hover:text-foreground flex size-9 items-center justify-center rounded-lg"
        >
          <X aria-hidden className="size-4" />
        </button>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={GETTING_STARTED_STEPS.length}
        aria-valuenow={count}
        aria-label={t(KEYS.gettingStarted.title)}
        data-slot="pill"
        className="bg-muted h-1 overflow-hidden rounded-full"
      >
        <span
          className={cn(
            'bg-success block h-full rounded-full transition-[width] duration-400',
            BAR_WIDTH[count] ?? 'w-full',
          )}
        />
      </div>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
        {GETTING_STARTED_STEPS.map((step) => {
          const isDone = done[step];
          return (
            <li key={step}>
              <button
                type="button"
                data-testid={IDS.gettingStartedStep(step)}
                data-done={isDone || undefined}
                onClick={() => onStep(step)}
                className={cn(
                  'hover:border-foreground/40 flex min-h-15 w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-start transition-colors',
                  isDone ? 'bg-muted/60' : 'bg-card',
                )}
              >
                {isDone ? (
                  <span
                    aria-hidden
                    data-slot="pill"
                    className="bg-success text-background flex size-6 flex-none items-center justify-center rounded-full"
                  >
                    <Check className="size-3.5" />
                  </span>
                ) : (
                  <span
                    aria-hidden
                    data-slot="pill"
                    className="border-muted-foreground/50 size-6 flex-none rounded-full border-[1.5px] border-dashed"
                  />
                )}
                <span className="min-w-0">
                  <span className="block text-[0.8125rem] font-semibold">
                    {t(KEYS.gettingStarted.step(step, 'title'))}
                  </span>
                  <span className="text-muted-foreground block text-xs">
                    {t(KEYS.gettingStarted.step(step, isDone ? 'done' : 'todo'))}
                  </span>
                </span>
                <span className="sr-only">
                  {isDone ? t(KEYS.gettingStarted.doneLabel) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
