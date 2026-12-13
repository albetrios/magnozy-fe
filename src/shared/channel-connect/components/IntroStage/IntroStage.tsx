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
import { Check, InstagramGlyph, Plus } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Intro stage: whether it is leaving for Meta, how many accounts
 * the workspace has, and its start and different-login handlers.
 */
export interface IntroStageProps {
  going: boolean;
  /** Accounts already in the workspace; 0 shows the first-time copy and Meta's asks. */
  connectedCount?: number;
  onStart: () => void;
  onDifferentLogin: () => void;
}

const asList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/**
 * Intro (connect-instagram.md › Intro stage): the white Instagram tile beside the kicker,
 * title and lead; a box with the plus tile, its line, Meta's asks the first time only, and the
 * butter "Continue to Meta" (spinner while leaving); then the different-login link, the
 * account count, and the note.
 */
export function IntroStage({
  going,
  connectedCount = 0,
  onStart,
  onDifferentLogin,
}: IntroStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const first = connectedCount === 0;
  const permissions = asList(t(KEYS.intro.permissions, { returnObjects: true }));
  return (
    <div className="flex flex-col gap-4" data-testid={IDS.stage('intro')}>
      <StageHeader
        layout="row"
        kicker={t(KEYS.intro.kicker)}
        title={t(KEYS.intro.title)}
        lead={first ? t(KEYS.intro.lead) : t(KEYS.intro.leadMore)}
        icon={<InstagramGlyph className="text-mark-instagram" />}
        tint="bg-card border-hard border-[1.5px] [&_svg]:size-7.5"
      />
      <div
        data-slot="card"
        className="bg-tone-lavender-tint flex flex-col gap-3 rounded-2xl border p-3.5"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="bg-tone-lavender text-tone-lavender-foreground flex size-8 flex-none items-center justify-center rounded-lg"
          >
            <Plus className="size-4.5" />
          </span>
          <div className="min-w-0">
            <p className="text-[0.90625rem] font-bold">
              {first ? t(KEYS.intro.boxTitle) : t(KEYS.intro.boxTitleMore)}
            </p>
            <p className="text-muted-foreground text-[0.8125rem]">
              {t(KEYS.intro.boxLine)}
            </p>
          </div>
        </div>
        {first ? (
          <>
            <p className="text-[0.8125rem] font-semibold">{t(KEYS.intro.asks)}</p>
            <ul className="flex flex-col gap-1.5 text-[0.8125rem]">
              {permissions.map((line) => (
                <li key={line} className="flex items-center gap-2">
                  <Check aria-hidden className="text-success size-3.5" />
                  {line}
                </li>
              ))}
            </ul>
          </>
        ) : null}
        <button
          type="button"
          data-testid={IDS.start}
          disabled={going}
          aria-busy={going}
          onClick={onStart}
          data-connect-primary=""
          className={cn(CONNECT_CTA_CLASS, 'min-h-12 w-full')}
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
      <button
        type="button"
        data-testid={IDS.differentLogin}
        disabled={going}
        onClick={onDifferentLogin}
        className={cn(CONNECT_LINK_CLASS, 'self-start')}
      >
        {t(KEYS.intro.differentLogin)}
      </button>
      {first ? null : (
        <p className="text-muted-foreground font-mono text-[0.71875rem]">
          {t(KEYS.intro.count, { count: connectedCount })}
        </p>
      )}
      <p className="text-muted-foreground text-center text-[0.78125rem]">
        {t(KEYS.intro.note)}
      </p>
    </div>
  );
}
