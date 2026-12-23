import { useTranslation } from 'react-i18next';

import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { STATUS_TONES } from '../../broadcast-status.ts';
import type { BroadcastStatus } from '../../broadcasts-contracts.ts';

/**
 * A broadcast's status chip (broadcasts.md › chips): Draft lavender with a
 * hollow ring dot, Scheduled
 * and Waiting for chats sky, Sending butter, Sent (`done`, D35) mint,
 * Cancelled blush. One Instagram stopped (`onHold`, D15) reads "On hold" in peach over its real
 * `data-status`. The list's cards and the report's header share it.
 */
export function BroadcastStatusChip({
  status,
  onHold = false,
  className,
}: {
  status: BroadcastStatus;
  /** Instagram stopped its sending, and the account is not paused. */
  onHold?: boolean;
  className?: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  return (
    <TonePill
      tone={onHold ? 'peach' : STATUS_TONES[status]}
      size="md"
      dot={status === 'draft' ? 'ring' : true}
      data-status={status}
      className={className}
    >
      {t(BROADCASTS_KEYS.status[onHold ? 'on_hold' : status])}
    </TonePill>
  );
}
