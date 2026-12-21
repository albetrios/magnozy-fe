import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { cn } from '@/lib/utils.ts';
import type { Tone } from '@/shared/api/app/app-schema.ts';
import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import {
  PersonAvatar,
  personInitials,
} from '@/shared/components/Cells/PersonAvatar/index.ts';
import { TonePill } from '@/shared/components/Cells/TonePill/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { AlertCircle, MessageCircle } from '@/shared/icons/index.ts';

import {
  BROADCASTS_KEYS,
  BROADCASTS_NS,
  BROADCASTS_TEST_IDS,
  recipientChatTestId,
} from '../../../broadcasts.constants.ts';
import {
  outcomeOf,
  reasonKeyOf,
  type Recipient,
  type RecipientOutcome,
} from '../../../shared/broadcast-recipients.ts';

const KEYS = BROADCASTS_KEYS.report;

/** Each outcome's chip tone (broadcast-report.md › Outcome chips). */
const OUTCOME_TONES: Readonly<Record<RecipientOutcome, Tone>> = {
  waiting: 'lavender',
  skipped: 'butter',
  failed: 'blush',
  tapped: 'lavender',
  replied: 'sky',
  delivered: 'mint',
};

/** `@username`, else the full name. */
function handleOf(recipient: Recipient): string {
  if (recipient.username) return `@${recipient.username}`;
  return recipient.full_name ?? '';
}

/** One recipient's row. */
function RecipientRow({
  recipient,
  onOpenChat,
}: {
  recipient: Recipient;
  onOpenChat: (recipient: Recipient) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  const { formatNumber } = useLocaleFormat();
  const outcome = outcomeOf(recipient);
  const handle = handleOf(recipient);
  const reason = t(KEYS.reasons[reasonKeyOf(recipient.reason)]);
  let chip: string = t(KEYS.outcomes[outcome]);
  if (outcome === 'skipped' || outcome === 'failed') {
    chip = t(KEYS.outcomes[outcome], { reason });
  }
  // "In the queue" only while it waits (D13); a skipped or failed row was never sent, so no time.
  let when: string | null = null;
  if (outcome === 'waiting') when = t(KEYS.outcomes.queue);
  else if (outcome !== 'skipped' && outcome !== 'failed' && recipient.sent_at !== null) {
    when = formatAgo(recipient.sent_at, formatNumber);
  }
  return (
    <li className="border-border flex items-center gap-3 border-t px-4 py-3 first:border-t-0">
      <PersonAvatar
        initials={personInitials(recipient.full_name ?? recipient.username ?? '')}
        tone={toneForLabel(handle)}
        size="card"
        src={recipient.profile_picture_url}
        // A rounded tile, not a disc (the design's `[data-fw-av]` radius 30%), 40px as in the design.
        className="[&_[data-slot=avatar-fallback]]:rounded-lg [&_[data-slot=avatar]]:size-10 [&_[data-slot=avatar]]:rounded-lg"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-sm font-bold">{handle}</span>
        <span className="flex flex-wrap items-center gap-2">
          <TonePill
            tone={OUTCOME_TONES[outcome]}
            size="md"
            dot={outcome === 'waiting' ? 'ring' : outcome !== 'failed'}
            icon={
              outcome === 'failed' ? (
                <AlertCircle aria-hidden className="size-3" />
              ) : undefined
            }
          >
            {chip}
          </TonePill>
          {when === null ? null : (
            <span className="text-caption text-muted-foreground">{when}</span>
          )}
        </span>
      </div>
      {recipient.replied ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={t(KEYS.openChatWith, { handle })}
          data-testid={recipientChatTestId(recipient.id)}
          className="rounded-md"
          onClick={() => onOpenChat(recipient)}
        >
          <MessageCircle aria-hidden />
          {t(KEYS.openChat)}
        </Button>
      ) : null}
    </li>
  );
}

/**
 * The recipients (broadcast-report.md › Recipient list): each one's avatar,
 * handle, outcome chip and time, and "Open chat" for those who replied. An
 * empty filter says so.
 */
export function RecipientList({
  recipients,
  emptyLabel,
  onOpenChat,
}: {
  recipients: readonly Recipient[];
  /** What an empty list says. */
  emptyLabel: string;
  onOpenChat: (recipient: Recipient) => void;
}) {
  const { t } = useTranslation(BROADCASTS_NS);
  if (recipients.length === 0) {
    return <p className="text-muted-foreground py-6 text-center text-sm">{emptyLabel}</p>;
  }
  return (
    <ul
      aria-label={t(KEYS.recipients)}
      data-testid={BROADCASTS_TEST_IDS.recipients}
      className={cn('border-border overflow-hidden rounded-lg border')}
    >
      {recipients.map((recipient) => (
        <RecipientRow key={recipient.id} recipient={recipient} onOpenChat={onOpenChat} />
      ))}
    </ul>
  );
}
