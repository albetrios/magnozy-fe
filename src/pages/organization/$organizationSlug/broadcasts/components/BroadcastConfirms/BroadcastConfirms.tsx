import { useTranslation } from 'react-i18next';

import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { AlertCircle } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../broadcasts.constants.ts';
import type { Broadcast } from '../../shared/broadcasts-contracts.ts';

const KEYS = BROADCASTS_KEYS.confirm;

/**
 * The cancel body: a sending broadcast, or one waiting for chats to open, may already have
 * reached people, who keep it; a scheduled one never goes out (D15).
 */
function cancelBodyKey(
  broadcast: Broadcast | null,
): typeof KEYS.cancelSending | typeof KEYS.cancelScheduled {
  const started =
    broadcast?.status === 'sending' || broadcast?.status === 'waiting_for_chats';
  return started ? KEYS.cancelSending : KEYS.cancelScheduled;
}

/**
 * The list's two confirms (broadcasts.md › Popups): "Cancel {name}?" — its
 * body for a sending (or waiting) or a scheduled broadcast — and "Delete this draft?".
 * Each stays open until its write lands (the shared confirm's busy state).
 */
export function BroadcastConfirms({
  cancelling,
  onCancellingChange,
  onCancel,
  deleting,
  onDeletingChange,
  onDelete,
}: {
  cancelling: Broadcast | null;
  onCancellingChange: (next: Broadcast | null) => void;
  onCancel: (broadcast: Broadcast) => Promise<unknown>;
  deleting: Broadcast | null;
  onDeletingChange: (next: Broadcast | null) => void;
  onDelete: (broadcast: Broadcast) => Promise<unknown>;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  return (
    <>
      <ConfirmDialog
        icon={AlertCircle}
        iconTone="blush"
        open={cancelling !== null}
        onOpenChange={(open) => {
          if (!open) onCancellingChange(null);
        }}
        title={t(KEYS.cancelTitle, { name: cancelling?.name ?? '' })}
        description={t(cancelBodyKey(cancelling))}
        cancelLabel={t(KEYS.keep)}
        confirmLabel={t(KEYS.cancelAction)}
        destructive
        testIds={{ dialog: BROADCASTS_TEST_IDS.cancelDialog }}
        onConfirm={async () => {
          if (cancelling) await onCancel(cancelling);
        }}
      />
      <ConfirmDialog
        icon={AlertCircle}
        iconTone="blush"
        open={deleting !== null}
        onOpenChange={(open) => {
          if (!open) onDeletingChange(null);
        }}
        title={t(KEYS.deleteTitle)}
        description={t(KEYS.deleteBody, { name: deleting?.name ?? '' })}
        cancelLabel={t(KEYS.dismiss)}
        confirmLabel={t(KEYS.deleteAction)}
        destructive
        testIds={{ dialog: BROADCASTS_TEST_IDS.deleteDialog }}
        onConfirm={async () => {
          if (deleting) await onDelete(deleting);
        }}
      />
    </>
  );
}
