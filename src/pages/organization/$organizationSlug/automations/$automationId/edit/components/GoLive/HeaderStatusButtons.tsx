import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/components/ui/button.tsx';
import { PauseGlyph, Play } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for the builder header's status buttons (Go live / Pause). */
export interface HeaderStatusButtonsProps {
  status: 'draft' | 'live' | 'paused';
  busy: boolean;
  /** The Go live tip while the account is paused: nothing would answer yet (AU-S1). */
  pausedNote?: string | null;
  onGoLive: () => void;
  onPause: () => void;
}

/**
 * The header's status button (D6): Pause while live (icon-only ≤767); otherwise Go live from
 * 768px — below it the footer carries Go live.
 */
export function HeaderStatusButtons({
  status,
  busy,
  pausedNote,
  onGoLive,
  onPause,
}: HeaderStatusButtonsProps) {
  const { t } = useTranslation(BUILDER_NS);
  if (status === 'live') {
    return (
      <Button
        type="button"
        variant="outline"
        disabled={busy}
        onClick={onPause}
        aria-label={t(KEYS.header.pauseAria)}
        data-testid={IDS.pause}
        className="h-10 rounded-md px-3 text-[0.84375rem] font-semibold max-md:size-11 max-md:px-0"
      >
        <PauseGlyph aria-hidden />
        <span className="max-md:sr-only">{t(KEYS.header.pause)}</span>
      </Button>
    );
  }
  return (
    <Button
      type="button"
      disabled={busy}
      onClick={onGoLive}
      title={pausedNote ?? t(KEYS.header.goLiveTip)}
      data-testid={IDS.goLive}
      className="bg-success text-success-foreground hover:bg-success/90 h-10 rounded-md px-3 text-[0.84375rem] font-semibold max-md:hidden"
    >
      <Play aria-hidden />
      {t(KEYS.header.goLive)}
    </Button>
  );
}
