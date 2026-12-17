import { type ReactNode, useId } from 'react';
import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { Checkbox } from '@/shared/components/ui/checkbox.tsx';
import { AlertCircle, type AppIcon, PauseGlyph, Zap } from '@/shared/icons/index.ts';

import {
  AUTOMATIONS_KEYS as KEYS,
  AUTOMATIONS_NS,
  AUTOMATIONS_TEST_IDS as IDS,
} from '../../automations.constants.ts';
import type { PendingAction } from '../../hooks/useRowActions/index.ts';
import { notReadyReason } from './not-ready-reason.ts';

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
 * The prototype's sticker per confirm (index.html `ask`): a bolt on butter for go live, resume
 * and "can't go live yet"; pause on blush; the danger alert on blush for delete.
 */
const ICON_OF: Record<
  PendingAction['kind'],
  { icon: AppIcon; tone: 'butter' | 'blush' }
> = {
  goLive: { icon: Zap, tone: 'butter' },
  resume: { icon: Zap, tone: 'butter' },
  notReady: { icon: Zap, tone: 'butter' },
  pause: { icon: PauseGlyph, tone: 'blush' },
  delete: { icon: AlertCircle, tone: 'blush' },
};

/**
 * The confirm every row action waits on (automations.md › Confirms): go live, resume, pause
 * (red, with "Keep follow-ups already on the way — they wait and go out when it’s on again" in its own box, on by default →
 * `mode: keep`), delete (red, Undo afterwards) and "can't go live yet" (opens the editor).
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
      reason: notReadyReason(pending.problems, t(KEYS.confirm.notReady.noKeywords)),
    });
  } else if (pending?.kind === 'pause') {
    description = (
      <>
        {t(KEYS.confirm.pause.body)}
        <span
          data-slot="card"
          className="bg-card text-foreground mt-3.5 flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start text-sm font-semibold"
        >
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
      destructive={kind === 'delete' || kind === 'pause'}
      icon={ICON_OF[kind].icon}
      iconTone={ICON_OF[kind].tone}
      testIds={{ dialog: `automations-confirm-${kind}` }}
      onConfirm={onConfirm}
    />
  );
}
