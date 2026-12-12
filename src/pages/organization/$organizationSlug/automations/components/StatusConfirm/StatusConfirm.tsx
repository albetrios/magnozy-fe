import { type ReactNode, useId } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Checkbox } from '@/shared/components/ui/checkbox.tsx';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { PendingAction } from '../../hooks/useRowActions/index.ts';

/**
 * Props for the confirm a row action waits on: the pending action, the keep-follow-ups
 * choice and its close and confirm handlers.
 */
export interface StatusConfirmProps {
  pending: PendingAction | null;
  keepFollowUps: boolean;
  onKeepFollowUps: (keep: boolean) => void;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

/**
 * The confirm every row action waits on (automations.md › Confirms): go live, resume, pause
 * (with "Keep sending follow-ups already on the way", on by default → `mode: keep`), delete
 * (destructive, Undo afterwards) and "can't go live yet" (opens the editor).
 */
export function StatusConfirm({
  pending,
  keepFollowUps,
  onKeepFollowUps,
  onClose,
  onConfirm,
}: StatusConfirmProps) {
  const { t } = useTranslation(AUTOMATIONS_NS);
  const keepId = useId();
  const kind = pending?.kind ?? 'goLive';
  const name = pending?.row.name ?? '';
  const copy = KEYS.confirm[kind];

  let description: ReactNode = t(copy.body, { name });
  if (pending?.kind === 'notReady') {
    description = t(KEYS.confirm.notReady.body, {
      reason: pending.problems.map((problem) => problem.message).join('. '),
    });
  } else if (pending?.kind === 'pause') {
    description = (
      <>
        {t(KEYS.confirm.pause.body)}
        <span className="mt-3 flex items-center gap-2 text-sm font-semibold">
          <Checkbox
            id={keepId}
            checked={keepFollowUps}
            onCheckedChange={(checked) => onKeepFollowUps(checked === true)}
            data-testid={IDS.pauseKeep}
          />
          <label htmlFor={keepId}>{t(KEYS.confirm.pause.keep)}</label>
        </span>
      </>
    );
  }

  return (
    <ConfirmDialog
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={t(copy.title, { name })}
      description={description}
      confirmLabel={t(copy.action)}
      cancelLabel={'cancel' in copy ? t(copy.cancel) : undefined}
      destructive={kind === 'delete'}
      testIds={{ dialog: `automations-confirm-${kind}` }}
      onConfirm={onConfirm}
    />
  );
}
