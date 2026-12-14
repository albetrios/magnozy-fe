import { type RefObject, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import {
  CONFIRM_BUTTON_CLASS,
  type ConfirmLayout,
  ConfirmPanel,
} from '@/shared/components/ConfirmDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Menu } from '@/shared/icons/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for the "Keep this copy?" dialog shown when an untouched duplicate is closed. */
export interface CopyGuardDialogProps {
  open: boolean;
  name: string;
  onCancel: () => void;
  onKeep: () => void;
  onDiscard: () => void;
}

/** What the "Keep this copy?" footer draws. */
interface CopyGuardFooterOptions {
  /** "Keep as draft" — the initial focus. */
  keepRef: RefObject<HTMLButtonElement | null>;
  cancelLabel: string;
  discardLabel: string;
  keepLabel: string;
  onCancel: () => void;
  onKeep: () => void;
  onDiscard: () => void;
}

/** The "Keep this copy?" footer — Cancel, Discard, Keep — sized for the frame's `layout`. */
function copyGuardFooter(
  layout: ConfirmLayout,
  {
    keepRef,
    cancelLabel,
    discardLabel,
    keepLabel,
    onCancel,
    onKeep,
    onDiscard,
  }: CopyGuardFooterOptions,
) {
  return (
    <>
      {/* The prototype's order: Cancel, then "Discard this copy" as a plain outline button. */}
      <Button
        type="button"
        variant="outline"
        className={CONFIRM_BUTTON_CLASS[layout]}
        onClick={onCancel}
      >
        {cancelLabel}
      </Button>
      <Button
        type="button"
        variant="outline"
        data-testid={IDS.copyDiscard}
        className={CONFIRM_BUTTON_CLASS[layout]}
        onClick={onDiscard}
      >
        {discardLabel}
      </Button>
      <Button
        ref={keepRef}
        type="button"
        data-testid={IDS.copyKeep}
        className={CONFIRM_BUTTON_CLASS[layout]}
        onClick={onKeep}
      >
        {keepLabel}
      </Button>
    </>
  );
}

/**
 * "Keep this copy?" (C-product §2.3 #20): closing a duplicate nobody changed asks whether to
 * keep it as a draft or discard it. Three actions, so it is the shared confirm frame
 * (`ConfirmPanel`, with the butter lines sticker) and not the two-button `ConfirmDialog`.
 */
export function CopyGuardDialog({
  open,
  name,
  onCancel,
  onKeep,
  onDiscard,
}: CopyGuardDialogProps) {
  const { t } = useTranslation(BUILDER_NS);
  const keepRef = useRef<HTMLButtonElement>(null);
  return (
    <ConfirmPanel
      open={open}
      onDismiss={onCancel}
      title={t(KEYS.copyGuard.title)}
      description={
        <div className="text-body text-muted-foreground-strong text-pretty">
          {t(KEYS.copyGuard.body, { name })}
        </div>
      }
      initialFocusRef={keepRef}
      testId={IDS.copyGuard}
      icon={Menu}
      iconTone="butter"
      footer={(layout) =>
        copyGuardFooter(layout, {
          keepRef,
          cancelLabel: t(KEYS.copyGuard.cancel),
          discardLabel: t(KEYS.copyGuard.discard),
          keepLabel: t(KEYS.copyGuard.keep),
          onCancel,
          onKeep,
          onDiscard,
        })
      }
    />
  );
}
