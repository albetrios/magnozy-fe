import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { cn } from '@/lib/utils.ts';
import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import { PersonAvatar, personInitials } from '@/shared/components/Cells/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { User } from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, inboxConversationTestId } from '../../inbox.constants.ts';
import {
  type Assignment,
  displayHandle,
  previewText,
} from '../../shared/conversation-format.ts';
import type { Conversation } from '../../shared/inbox-contracts.ts';

/**
 * One conversation in the list (inbox.md › Data display): avatar, handle,
 * unread dot, time, preview and who holds it. 84px rows on desktop; 88px
 * cards on phones. The current row is `aria-current` on a lavender wash. The
 * row is named by what it shows (handle, unread, time, preview, assignee) — no
 * `aria-label` over it, so the spoken name matches the visible text (WCAG 2.5.3).
 */
export function ConversationRow({
  conversation,
  assignment,
  assigneeName,
  current,
  onOpen,
}: {
  conversation: Conversation;
  assignment: Assignment;
  /** The teammate's name when a teammate holds it. */
  assigneeName: string | null;
  current: boolean;
  onOpen: (conversation: Conversation) => void;
}) {
  const { t } = useTranslation(INBOX_NS);
  const { formatNumber } = useLocaleFormat();
  const handle = displayHandle(conversation);
  const unread = conversation.unread_count > 0;
  const assignee = {
    me: t(INBOX_KEYS.list.you),
    teammate: assigneeName ?? t(INBOX_KEYS.list.teammate),
    app: t(INBOX_KEYS.list.instagramApp),
    none: t(INBOX_KEYS.list.unassigned),
  }[assignment];
  return (
    <button
      type="button"
      data-slot="conversation-row"
      data-testid={inboxConversationTestId(conversation.id)}
      data-unread={unread || undefined}
      aria-current={current ? 'true' : undefined}
      onClick={() => onOpen(conversation)}
      className={cn(
        'flex w-full cursor-pointer items-center gap-3 text-start transition-colors duration-150',
        'md:border-border md:hover:bg-muted md:h-21 md:border-b md:px-4 md:py-3',
        'max-md:bg-card max-md:border-border max-md:active:bg-muted max-md:min-h-22 max-md:rounded-2xl max-md:border max-md:px-4 max-md:py-3.5',
        current && 'bg-tone-lavender/55 md:hover:bg-tone-lavender/55',
      )}
    >
      <PersonAvatar
        initials={personInitials(handle.replace(/^@/, '') || '?')}
        tone={toneForLabel(handle)}
        src={conversation.contact.profile_picture_url}
        size="identity"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span
            dir="auto"
            className="min-w-0 truncate text-sm leading-[1.3] font-bold max-md:text-base"
          >
            {handle}
          </span>
          {unread ? (
            <span
              data-slot="unread-dot"
              className="bg-tone-lavender-foreground size-2.25 flex-none rounded-full"
            >
              <span className="sr-only">{t(INBOX_KEYS.list.unread)}</span>
            </span>
          ) : null}
          <span className="text-muted-foreground ms-auto flex-none text-xs whitespace-nowrap">
            {formatAgo(conversation.last_message.at, formatNumber)}
          </span>
        </span>
        <span
          dir="auto"
          className={cn(
            'min-w-0 truncate text-xs leading-[1.4] max-md:line-clamp-2 max-md:text-sm max-md:whitespace-normal',
            unread ? 'text-foreground font-semibold' : 'text-muted-foreground',
          )}
        >
          {previewText(conversation, t)}
        </span>
        <span
          className={cn(
            'flex min-w-0 items-center gap-1 text-xs leading-[1.4]',
            assignment === 'none'
              ? 'text-muted-foreground'
              : 'text-tone-lavender-foreground',
          )}
        >
          <User className="size-3.5 flex-none" aria-hidden />
          <span className="truncate">{assignee}</span>
        </span>
      </span>
    </button>
  );
}
