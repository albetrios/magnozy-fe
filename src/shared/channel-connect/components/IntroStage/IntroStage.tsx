import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import {
  CONNECT_CTA_CLASS,
  CONNECT_LINK_CLASS,
} from '@/shared/channel-connect/connect-styles.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { InstagramGlyph, Plus } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Intro stage: whether it is leaving for Meta, how many accounts
 * the workspace has, and its start and different-login handlers.
 */
export interface IntroStageProps {
  going: boolean;
  /** Accounts already in the workspace — the count line under the different-login link. */
  connectedCount?: number;
  onStart: () => void;
  onDifferentLogin: () => void;
}

/**
 * Intro (connect-instagram.md › Intro stage): the white Instagram tile beside the kicker,
 * title and lead; a box with the plus tile, its line and the butter "Continue to Meta"
 * (spinner while leaving); then the different-login link, the account count, and the note.
 * The sheet is always "Add another Instagram account" (first connect is onboarding's own
 * step), so its heading, lead and box all speak the add-another copy (H:6744).
 */
export function IntroStage({
  going,
  connectedCount = 0,
  onStart,
  onDifferentLogin,
}: IntroStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  return (
    <div className="flex flex-col gap-4" data-testid={IDS.stage('intro')}>
      <StageHeader
        layout="row"
        kicker={t(KEYS.intro.kicker)}
        title={t(KEYS.intro.title)}
        lead={t(KEYS.intro.leadMore)}
        icon={<InstagramGlyph className="text-mark-instagram" />}
        tint="bg-card border-hard border-[1.5px] [&_svg]:size-7.5"
      />
      <div
        data-slot="card"
        className="bg-tone-lavender-tint border-hard flex flex-col gap-3.5 rounded-xl border-[1.5px] p-4.5"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="bg-tone-lavender text-tone-lavender-foreground flex size-9 flex-none -rotate-4 items-center justify-center rounded-md"
          >
            <Plus className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[0.96875rem] leading-[1.3] font-extrabold">
              {t(KEYS.intro.boxTitleMore)}
            </p>
            <p className="text-muted-foreground mt-0.75 text-[0.84375rem] leading-[1.45]">
              {t(KEYS.intro.boxLine)}
            </p>
          </div>
        </div>
        <button
          type="button"
          data-testid={IDS.start}
          // Busy, not disabled: a disabled button drops focus, and the prototype keeps its
          // focus ring on "Taking you to Meta…" while the page leaves (D175).
          aria-busy={going}
          onClick={going ? undefined : onStart}
          data-connect-primary=""
          className={cn(CONNECT_CTA_CLASS, 'min-h-12 w-full aria-busy:cursor-wait')}
        >
          {going ? (
            <Spinner aria-hidden className="size-4" />
          ) : (
            <span
              aria-hidden
              data-slot="card"
              className="bg-card flex size-6 items-center justify-center rounded-md [&_svg]:size-4"
            >
              <InstagramGlyph className="text-mark-instagram" />
            </span>
          )}
          {going ? t(KEYS.intro.going) : t(KEYS.intro.cta)}
        </button>
      </div>
      {/* The design's foot row: the different-login link, and the account count at its end. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <button
          type="button"
          data-testid={IDS.differentLogin}
          disabled={going}
          onClick={onDifferentLogin}
          className={cn(CONNECT_LINK_CLASS, 'self-start')}
        >
          {t(KEYS.intro.differentLogin)}
        </button>
        <p className="text-muted-foreground font-mono text-[0.71875rem]">
          {t(KEYS.intro.count, { count: connectedCount })}
        </p>
      </div>
      <p className="text-muted-foreground text-center text-[0.78125rem]">
        {t(KEYS.intro.note)}
      </p>
    </div>
  );
}
