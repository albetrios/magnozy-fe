import { useTranslation } from 'react-i18next';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Clock, Send } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import { type EditorValues, scheduledAt } from '../../broadcast-editor-model.ts';
import type { AudienceCount } from '../../broadcasts-contracts.ts';
import { useSummaryFormat } from './use-summary-format.ts';

const KEYS = BROADCASTS_KEYS.editor.confirm;

/** The sentence the confirm adds while the selected account is paused (D9); `null` when live. */
function usePausedNote(): string | null {
  const { t } = useTranslation(BROADCASTS_NS);
  const account = useChannelAccounts().current;
  return account?.isPaused
    ? t(BROADCASTS_KEYS.paused.confirm, { handle: atHandle(account) })
    : null;
}

/**
 * The send confirm (broadcast-editor.md › Confirm bodies): "Send it now?"
 * with who gets it now and who won't (outside the 24-hour window), or
 * "Schedule this broadcast?" with the time or the days it waits — and, while
 * the selected account is paused, that nothing goes out until it is resumed
 * (D9). It stays up until the save and send land.
 */
export function SendConfirm({
  open,
  onOpenChange,
  values,
  count,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: EditorValues;
  count: AudienceCount | undefined;
  onConfirm: () => Promise<void>;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const format = useSummaryFormat();
  const pausedNote = usePausedNote();
  const name = values.name.trim();
  let title = t(KEYS.scheduleTitle);
  let description: string;
  if (values.timing === 'now') {
    title = t(KEYS.sendTitle);
    const matched = count?.matched ?? 0;
    const now = count?.can_receive_now ?? matched;
    const outside = Math.max(0, matched - now);
    description = t(KEYS.sendBody, { count: now, formattedCount: formatNumber(now) });
    if (outside > 0) {
      description += ` ${t(KEYS.sendOutside, { count: outside, formattedCount: formatNumber(outside) })}`;
    }
  } else if (values.timing === 'open') {
    description = t(KEYS.scheduleOpenBody, { name, count: values.days });
  } else {
    const at = scheduledAt(values);
    const date = at ? format.dateTime(at) : '';
    // The prototype names who it goes to ("… goes to 4 people on …") once the count is known.
    const reach = count?.matched;
    description =
      reach == null
        ? t(KEYS.scheduleBody, { name, date })
        : t(KEYS.scheduleReach, {
            name,
            date,
            count: reach,
            formattedCount: formatNumber(reach),
          });
  }
  if (pausedNote) description += ` ${pausedNote}`;
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      cancelLabel={t(KEYS.cancel)}
      confirmLabel={
        values.timing === 'now'
          ? t(BROADCASTS_KEYS.editor.footer.sendNow)
          : t(BROADCASTS_KEYS.editor.footer.schedule)
      }
      // The prototype's sticker: a clock (butter) to schedule, a plane (lavender) to send now.
      icon={values.timing === 'now' ? Send : Clock}
      iconTone={values.timing === 'now' ? 'lavender' : 'butter'}
      testIds={{ dialog: BROADCASTS_TEST_IDS.sendDialog }}
      onConfirm={onConfirm}
    />
  );
}
