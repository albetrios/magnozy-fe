import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Checkbox } from '@/shared/components/ui/checkbox.tsx';
import { PauseGlyph } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as LIST_KEYS,
  AUTOMATIONS_NS,
} from '../../../../automations.constants.ts';
import type { PauseMode } from '../../../../shared/automation-contracts.ts';
import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';

/** Props for the builder's pause confirm: its open state, the name and the pause handler. */
export interface PauseConfirmProps {
  open: boolean;
  name: string;
  /** The account is paused: the automation answers nobody already, so it is not said to (AU-S1). */
  accountPaused?: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (mode: PauseMode) => Promise<void>;
}

/**
 * The header Pause's confirm (automation-builder.md › Success: "the same Pause dialog as the
 * list"): "Keep follow-ups already on the way — they wait and go out when it’s on again", on by default → `mode: keep`.
 */
export function PauseConfirm({
  open,
  name,
  accountPaused = false,
  onOpenChange,
  onConfirm,
}: PauseConfirmProps) {
  const { t } = useTranslation(BUILDER_NS);
  const { t: tList } = useTranslation(AUTOMATIONS_NS);
  const keepId = useId();
  const [keep, setKeep] = useState(true);
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t(KEYS.pause.title, { name })}
      description={
        <>
          {accountPaused
            ? tList(LIST_KEYS.confirm.pause.bodyAccountPaused)
            : t(KEYS.pause.body)}
          <span className="mt-3 flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold">
            <Checkbox
              id={keepId}
              checked={keep}
              onCheckedChange={(checked) => setKeep(checked === true)}
              data-testid={IDS.pauseKeep}
            />
            <label htmlFor={keepId}>{t(KEYS.pause.keep)}</label>
          </span>
        </>
      }
      confirmLabel={t(KEYS.pause.action)}
      cancelLabel={t(KEYS.pause.cancel)}
      destructive
      icon={PauseGlyph}
      iconTone="blush"
      testIds={{ dialog: IDS.pauseConfirm }}
      onConfirm={() => onConfirm(keep ? 'keep' : 'cancel')}
    />
  );
}
