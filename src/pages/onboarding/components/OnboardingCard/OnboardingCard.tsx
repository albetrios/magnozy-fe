import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { ChevronLeft } from '@/shared/icons/index.ts';

import {
  ONBOARDING_KEYS as KEYS,
  ONBOARDING_NS,
  ONBOARDING_TEST_IDS as IDS,
} from '../../onboarding.constants.ts';

/**
 * Props for the onboarding wizard's card frame: progress, kicker, back and skip, and the
 * step it renders.
 */
export interface OnboardingCardProps {
  /** The progress bar's value out of 4 (2 / 3 / 3 / 4). */
  progress: number;
  kicker: string;
  onBack?: () => void;
  onSkip?: () => void;
  /** Replays the step's rise when it changes. */
  stepKey: string;
  children: ReactNode;
}

/**
 * The onboarding card (onboarding.md › Regions; H:3323): a 460px card, the same size on
 * every step — min(640px, 100dvh − 150px) tall, at least 520px; below 768px it fills the
 * viewport (100dvh − 120px, 24px corners). The 4px progress bar, the header (Back, the
 * mono kicker, Skip), then the scrolling body the step fills.
 */
export function OnboardingCard({
  progress,
  kicker,
  onBack,
  onSkip,
  stepKey,
  children,
}: OnboardingCardProps) {
  const { t } = useTranslation(ONBOARDING_NS);
  return (
    // The look paints every card with `--elevation-card` (flat); this one floats on the
    // canvas (H:3323), so it points that token at the panel shadow.
    <section
      data-slot="card"
      data-testid={IDS.card}
      aria-labelledby="onboarding-step-heading"
      className="bg-card animate-rise relative mx-auto flex h-[calc(100dvh-7.5rem)] w-full max-w-[28.75rem] flex-col overflow-hidden rounded-2xl border [--elevation-card:var(--elevation-panel)] md:h-[min(40rem,calc(100dvh-9.375rem))] md:min-h-[32.5rem] md:rounded-3xl"
    >
      {/* The bar is the visual twin of the kicker ("Step 3 of 4 · …"), which screen readers
          already get as text — so the bar is hidden and the kicker carries the progress. */}
      <div
        aria-hidden
        data-testid={IDS.progress}
        data-value={progress}
        className="bg-muted h-1 flex-none"
      >
        <span
          data-value={progress}
          className="block h-full rounded-e-xs bg-linear-to-r from-(--auth-panel-lilac) to-(--auth-panel-blush) transition-[width] duration-350 ease-out data-[value='2']:w-1/2 data-[value='3']:w-3/4 data-[value='4']:w-full rtl:bg-linear-to-l"
        />
      </div>
      <div className="flex min-h-14 flex-none items-center gap-2 px-4 py-2">
        {onBack ? (
          <button
            data-slot="button"
            type="button"
            onClick={onBack}
            aria-label={t(KEYS.back)}
            data-testid={IDS.back}
            className="bg-muted hover:bg-foreground/8 focus-visible:outline-ring flex size-10 flex-none items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <ChevronLeft aria-hidden className="size-4.5 rtl:rotate-180" />
          </button>
        ) : null}
        <span className="sr-only">{t(KEYS.progressAria)}</span>
        <span className="text-muted-foreground min-w-0 flex-1 ps-2 font-mono text-[0.65625rem] font-medium tracking-[.08em] uppercase">
          {kicker}
        </span>
        {onSkip ? (
          <button
            data-slot="button"
            type="button"
            onClick={onSkip}
            data-testid={IDS.skip}
            className="text-muted-foreground hover:text-foreground focus-visible:outline-ring min-h-10 rounded-md px-3 text-[0.84375rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {t(KEYS.skip)}
          </button>
        ) : null}
      </div>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 pt-3 pb-5 md:px-6 md:pb-6">
        <div
          key={stepKey}
          className="animate-rise flex flex-1 flex-col motion-reduce:animate-none"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
