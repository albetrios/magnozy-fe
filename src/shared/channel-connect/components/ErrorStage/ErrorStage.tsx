import { useTranslation } from 'react-i18next';

import { TONE_CLASSES } from '@/shared/app/app-tones.ts';
import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { StageHeader } from '@/shared/channel-connect/components/StageHeader/index.ts';
import type { ConnectErrorKind } from '@/shared/channel-connect/connect-model.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { TriangleAlert } from '@/shared/icons/index.ts';

/**
 * Props for the connect flow's Error stage: the error kind, the account handle, and its
 * retry and back actions.
 */
export interface ErrorStageProps {
  kind: ConnectErrorKind;
  handle?: string;
  onRetry: () => void;
  onBack: () => void;
  /** The back button's label — onboarding's inline variant says "Back". */
  backLabel?: string;
}

const asList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [];

/** The error stage: what happened, how to fix it, Try again (or Try another account). */
export function ErrorStage({
  kind,
  handle,
  onRetry,
  onBack,
  backLabel,
}: ErrorStageProps) {
  const { t } = useTranslation(CONNECT_NS);
  const part = (name: 'kicker' | 'title' | 'body') =>
    t(KEYS.error.part(kind, name), { handle });
  const fixes = asList(t(KEYS.error.part(kind, 'fix'), { returnObjects: true }));
  return (
    <div role="alert" className="flex flex-col gap-5" data-testid={IDS.stage('error')}>
      <StageHeader
        kicker={part('kicker')}
        title={part('title')}
        lead={part('body')}
        icon={<TriangleAlert />}
        tint={TONE_CLASSES.blush.surface}
      />
      <div>
        <h3 className="text-sm font-bold">{t(KEYS.error.fixTitle)}</h3>
        <ol className="mt-2 flex list-decimal flex-col gap-1 ps-5 text-[0.8125rem]">
          {fixes.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          data-testid={IDS.retry}
          onClick={onRetry}
          className="min-h-12 rounded-xl"
        >
          {t(kind === 'oneelse' ? KEYS.error.retryAnother : KEYS.error.retry)}
        </Button>
        <Button
          type="button"
          variant="outline"
          data-testid={IDS.errorBack}
          onClick={onBack}
          className="min-h-11 rounded-xl"
        >
          {backLabel ?? t(KEYS.error.back)}
        </Button>
      </div>
      <p className="text-muted-foreground text-[0.78125rem]">{t(KEYS.error.note)}</p>
    </div>
  );
}
