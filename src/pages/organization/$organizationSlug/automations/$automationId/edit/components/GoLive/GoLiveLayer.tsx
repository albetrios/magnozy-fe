import { useTranslation } from 'react-i18next';

import { Confetti } from '@/shared/components/Confetti/index.ts';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Zap } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/**
 * Props for the go-live layer: the confirm dialog's open state and confirm handler, and
 * the confetti once live.
 */
export interface GoLiveLayerProps {
  name: string;
  /** Said in place of "It starts answering…" while the account is paused: nothing answers yet. */
  pausedNote?: string | null;
  asking: boolean;
  onAskingChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  celebrating: boolean;
  onCelebrated: () => void;
  /**
   * As the confirm closes: `true` when it focused a field the quiet save refused, so focus does
   * not go back to Go live.
   */
  takeFocusOnClose?: () => boolean;
}

/** The go-live confirm, over the builder (D6), and the confetti once it is live. */
export function GoLiveLayer({
  name,
  pausedNote = null,
  asking,
  onAskingChange,
  onConfirm,
  celebrating,
  onCelebrated,
  takeFocusOnClose,
}: GoLiveLayerProps) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <>
      <ConfirmDialog
        open={asking}
        onOpenChange={onAskingChange}
        title={t(KEYS.goLive.title, { name })}
        description={pausedNote ?? t(KEYS.goLive.body)}
        confirmLabel={t(KEYS.goLive.action)}
        cancelLabel={t(KEYS.goLive.cancel)}
        icon={Zap}
        iconTone="mint"
        testIds={{ accept: IDS.goLiveConfirm, cancel: IDS.goLiveCancel }}
        takeFocusOnClose={takeFocusOnClose}
        onConfirm={onConfirm}
      />
      {celebrating ? <Confetti show onDone={onCelebrated} /> : null}
    </>
  );
}
