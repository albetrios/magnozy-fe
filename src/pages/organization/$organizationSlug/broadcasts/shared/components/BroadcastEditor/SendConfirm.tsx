import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { ConfirmDialog } from '@/shared/components/ConfirmDialog/index.ts';
import { useChannelAccount } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { Clock, Send } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
} from '../../../broadcasts.constants.ts';
import { type EditorValues, scheduledAt } from '../../broadcast-editor-model.ts';
import type { AudienceCount } from '../../broadcasts-contracts.ts';
import { outsideOf, skippedInAutomationOf } from './editor-summary.ts';
import { useSummaryFormat } from './use-summary-format.ts';

const KEYS = BROADCASTS_KEYS.editor.confirm;

/**
 * The sentence the confirm adds while the broadcast's account is paused (D9); `null` when
 * live. It reads the account the editor sends from — not the shell's current pick, which an
 * edit link opened on another account does not follow.
 */
function usePausedNote(accountId: string | null): string | null {
  const { t } = useTranslation(BROADCASTS_NS);
  const account = useChannelAccount(accountId);
  return account?.isPaused
    ? t(BROADCASTS_KEYS.paused.confirm, { handle: atHandle(account) })
    : null;
}

/** "{name} goes to {N} people on {date}" once the count is known, else without the count. */
function scheduleBody(
  t: TFunction,
  name: string,
  date: string,
  count: AudienceCount | undefined,
  formatNumber: (value: number) => string,
): string {
  // The prototype names who it goes to ("… goes to 4 people on …") once the count is known.
  const reach = count?.matched;
  return reach == null
    ? t(KEYS.scheduleBody, { name, date })
    : t(KEYS.scheduleReach, {
        name,
        date,
        count: reach,
        formattedCount: formatNumber(reach),
      });
}

/**
 * "{N} people get it now", or "Nobody gets it now"; `null` while the count still runs — no number
 * is known then, and 0 would be untrue (#25).
 */
function sendBody(
  t: TFunction,
  count: AudienceCount | undefined,
  notReached: number,
  formatNumber: (value: number) => string,
): string | null {
  if (count?.matched == null) return null;
  const now = Math.max(0, count.matched - notReached);
  return now === 0
    ? t(KEYS.sendNobody)
    : t(KEYS.sendBody, { count: now, formattedCount: formatNumber(now) });
}

/**
 * The send confirm (broadcast-editor.md › Confirm bodies): "Send it now?"
 * with who gets it now, or "Schedule this broadcast?" with the time or the
 * days it waits — each followed, for a send now or at a set time, by who
 * won't get it (skipped in an automation, then outside the 24-hour window).
 * While the broadcast's account is paused, that comes first: nothing goes out
 * until it is resumed (D9), so Send now leaves out "N get it now". It stays up
 * until the save and send land.
 */
export function SendConfirm({
  open,
  onOpenChange,
  values,
  count,
  accountId,
  onConfirm,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  values: EditorValues;
  /** The account the broadcast sends from (the editor's `accountId`). */
  accountId: string | null;
  count: AudienceCount | undefined;
  onConfirm: () => Promise<void>;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const format = useSummaryFormat();
  const pausedNote = usePausedNote(accountId);
  const name = values.name.trim();
  const isNow = values.timing === 'now';
  const outside = outsideOf(count);
  const outsideNote =
    values.timing !== 'open' && outside > 0
      ? t(KEYS.sendOutside, { count: outside, formattedCount: formatNumber(outside) })
      : null;
  const skipped = skippedInAutomationOf(values, count);
  const skippedNote =
    skipped > 0
      ? t(KEYS.skipped, { count: skipped, formattedCount: formatNumber(skipped) })
      : null;
  let body: string | null;
  if (isNow) {
    body = pausedNote ? null : sendBody(t, count, outside + skipped, formatNumber);
  } else if (values.timing === 'open') {
    body = t(KEYS.scheduleOpenBody, { name, count: values.days });
  } else {
    const at = scheduledAt(values, format.timeZone);
    body = scheduleBody(t, name, at ? format.dateTime(at) : '', count, formatNumber);
  }
  const description = [pausedNote, body, skippedNote, outsideNote]
    .filter((sentence) => sentence !== null)
    .join(' ');
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={isNow ? t(KEYS.sendTitle) : t(KEYS.scheduleTitle)}
      description={description}
      cancelLabel={t(KEYS.cancel)}
      confirmLabel={
        isNow
          ? t(BROADCASTS_KEYS.editor.footer.sendNow)
          : t(BROADCASTS_KEYS.editor.footer.schedule)
      }
      // The prototype's sticker: a clock (butter) to schedule, a plane (lavender) to send now.
      icon={isNow ? Send : Clock}
      iconTone={isNow ? 'lavender' : 'butter'}
      testIds={{ dialog: BROADCASTS_TEST_IDS.sendDialog }}
      onConfirm={onConfirm}
    />
  );
}
