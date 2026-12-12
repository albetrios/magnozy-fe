import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { Check, InstagramGlyph, Plus } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Intro stage: whether it is leaving for Meta, and its start
 * and different-login handlers.
 */
export interface IntroStageProps {
  going: boolean;
  onStart: () => void;
  onDifferentLogin: () => void;
}

const asList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/** Intro: what Meta will ask, and Continue to Meta (48px, spinner while leaving). */
export function IntroStage({ going, onStart, onDifferentLogin }: IntroStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const permissions = asList(t(KEYS.intro.permissions, { returnObjects: true }));
  return (
    <div className="flex flex-col gap-5" data-testid={IDS.stage('intro')}>
      <StageHeader
        kicker={t(KEYS.intro.kicker)}
        title={t(KEYS.intro.title)}
        lead={t(KEYS.intro.lead)}
        icon={<InstagramGlyph />}
        tint="bg-background"
      />
      <div
        data-slot="card"
        className="bg-card flex flex-col gap-3 rounded-2xl border p-4"
      >
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className={`flex size-9 items-center justify-center rounded-xl ${TONE_CLASSES.butter.surface}`}
          >
            <Plus className="size-4.5" />
          </span>
          <div>
            <p className="font-bold">{t(KEYS.intro.boxTitle)}</p>
            <p className="text-muted-foreground text-[0.8125rem]">
              {t(KEYS.intro.boxLine)}
            </p>
          </div>
        </div>
        <p className="text-[0.8125rem] font-semibold">{t(KEYS.intro.asks)}</p>
        <ul className="flex flex-col gap-1.5 text-[0.8125rem]">
          {permissions.map((line) => (
            <li key={line} className="flex items-center gap-2">
              <Check aria-hidden className="text-success size-3.5" />
              {line}
            </li>
          ))}
        </ul>
        <Button
          type="button"
          data-testid={IDS.start}
          disabled={going}
          aria-busy={going}
          onClick={onStart}
          className="min-h-12 rounded-xl text-[0.90625rem] font-bold"
        >
          {going ? <Spinner aria-hidden /> : <InstagramGlyph aria-hidden />}
          {going ? t(KEYS.intro.going) : t(KEYS.intro.cta)}
        </Button>
      </div>
      <button
        type="button"
        data-testid={IDS.differentLogin}
        disabled={going}
        onClick={onDifferentLogin}
        className="text-primary self-start text-[0.8125rem] font-semibold underline-offset-4 hover:underline"
      >
        {t(KEYS.intro.differentLogin)}
      </button>
      <p className="text-muted-foreground text-[0.78125rem]">{t(KEYS.intro.note)}</p>
    </div>
  );
}
