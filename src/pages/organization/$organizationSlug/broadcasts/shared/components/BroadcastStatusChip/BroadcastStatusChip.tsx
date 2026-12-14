import { useTranslation } from 'react-i18next';

import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../../broadcasts.constants.ts';
import { STATUS_TONES } from '../../broadcast-status.ts';
import type { BroadcastStatus } from '../../broadcasts-contracts.ts';

/**
 * A broadcast's status chip (broadcasts.md › chips): Draft lavender with a
 * hollow ring dot, Scheduled
 * and Waiting for chats sky, Sending butter, Sent (`done`, D35) mint,
 * Cancelled blush. The list's cards and the report's header share it.
 */
export function BroadcastStatusChip({
  status,
  className,
}: {
  status: BroadcastStatus;
  className?: string;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  return (
    <TonePill
      tone={STATUS_TONES[status]}
      size="md"
      dot={status === 'draft' ? 'ring' : true}
      data-status={status}
      className={className}
    >
      {t(BROADCASTS_KEYS.status[status])}
    </TonePill>
  );
}
