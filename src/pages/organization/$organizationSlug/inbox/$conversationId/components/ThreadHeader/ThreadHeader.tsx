import { useRouter } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { toneForLabel } from '@/shared/app/app-tone-label.ts';
import { PersonAvatar, personInitials } from '@/shared/components/Cells/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import { useMyMembershipId } from '@/shared/hooks/useMyMembership/index.ts';
import {
  ChevronLeft,
  Mail,
  MoreHorizontal,
  Plus,
  User,
  X,
} from '@/shared/icons/index.ts';

import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from '../../../inbox.constants.ts';
import { assignmentOf, displayHandle } from '../../../shared/conversation-format.ts';
import {
  useMarkConversationUnread,
  useReleaseConversation,
  useTakeConversation,
} from '../../../shared/hooks/useInbox/index.ts';
import type { Conversation } from '../../../shared/inbox-contracts.ts';
import { audienceContactHref } from '../../../shared/inbox-links.ts';

/**
 * The account a conversation belongs to, as "@handle" — only when the workspace has more than
 * one usable account, so the member can tell which one the replies go from (lane 12 #8, D20);
 * `null` with one account, or when its account is not listed (revoked).
 */
function useConversationAccountHandle(conversation: Conversation): string | null {
  const { accounts } = useChannelAccounts();
  const usable = accounts.filter((account) => account.status !== 'revoked');
  if (usable.length < 2) return null;
  return atHandle(
    usable.find((account) => account.id === conversation.channel_account_id) ?? null,
  );
}

/**
 * The thread header (inbox.md › Thread header): back (phones), avatar, handle,
 * who holds it, then "View in Audience" and Take / Take over / Unassign me.
 * On phones the actions fold into Take plus a ⋯ menu: View in Audience,
 * Unassign me, and Mark as unread (`POST …/unread`), which closes the thread.
 */
export function ThreadHeader({
  conversation,
  organizationSlug,
  onBack,
}: {
  conversation: Conversation;
  organizationSlug: string;
  onBack: () => void;
}) {
  const { t } = useTranslation(INBOX_NS);
  const router = useRouter();
  const canWrite = useCan({ permission: 'contact:update' });
  const myMembershipId = useMyMembershipId();
  const members = useMembers();
  const take = useTakeConversation();
  const release = useReleaseConversation();
  const markUnread = useMarkConversationUnread();
  const handle = displayHandle(conversation);
  const accountHandle = useConversationAccountHandle(conversation);
  const assignment = assignmentOf(conversation, myMembershipId);
  const teammate =
    members.rows.find((member) => member.id === conversation.taken_by_member_id)?.name ??
    t(INBOX_KEYS.list.teammate);
  const assignmentText = {
    me: t(INBOX_KEYS.thread.assignedYou),
    teammate: t(INBOX_KEYS.thread.assignedTo, { name: teammate }),
    app: t(INBOX_KEYS.thread.assignedApp),
    none: t(INBOX_KEYS.thread.unassigned),
  }[assignment];
  // Take or Take over depends on who I am (#60): neither is offered while that still loads.
  const canTake = canWrite && myMembershipId !== undefined && assignment !== 'me';
  const canRelease = canWrite && assignment === 'me';
  const takeLabel = t(
    assignment === 'none' ? INBOX_KEYS.thread.take : INBOX_KEYS.thread.takeOver,
  );
  const openAudience = () =>
    void router.navigate({
      href: audienceContactHref(organizationSlug, conversation.contact.id),
    });

  return (
    <div className="border-border flex min-h-16 flex-none items-center gap-3 border-b px-4 py-3 max-md:gap-2 max-md:p-2">
      <Button
        type="button"
        // Prototype phone back (`data-fw-ibback`): a bare 44px chevron, no border.
        variant="ghost"
        size="icon-lg"
        aria-label={t(INBOX_KEYS.thread.back)}
        data-testid={INBOX_TEST_IDS.back}
        onClick={onBack}
        className="size-11 flex-none md:hidden"
      >
        <ChevronLeft className="size-4.5 rtl:-scale-x-100" aria-hidden />
      </Button>
      <PersonAvatar
        initials={personInitials(handle.replace(/^@/, '') || '?')}
        tone={toneForLabel(handle)}
        src={conversation.contact.profile_picture_url}
        size="card"
      />
      <div className="min-w-0 flex-1">
        <h2
          dir="auto"
          className="font-heading truncate text-xl leading-tight font-extrabold tracking-tight max-md:line-clamp-2 max-md:text-base max-md:whitespace-normal"
        >
          {handle}
        </h2>
        <p
          className={cn(
            'text-caption mt-0.5 flex items-center gap-1.5 font-semibold',
            assignment === 'none'
              ? 'text-muted-foreground'
              : 'text-tone-lavender-foreground',
          )}
        >
          <User className="size-3.5" aria-hidden />
          <span className="truncate">{assignmentText}</span>
          {accountHandle ? (
            <>
              <span aria-hidden className="text-muted-foreground">
                ·
              </span>
              <span
                dir="auto"
                data-testid={INBOX_TEST_IDS.threadAccount}
                className="text-muted-foreground truncate"
              >
                {t(INBOX_KEYS.thread.viaAccount, { handle: accountHandle })}
              </span>
            </>
          ) : null}
        </p>
      </div>
      <div className="ms-auto hidden flex-wrap items-center gap-2 md:flex">
        <Button
          type="button"
          variant="outline"
          onClick={openAudience}
          data-testid={INBOX_TEST_IDS.viewAudience}
          className="min-h-10 gap-2 rounded-xl"
        >
          <User aria-hidden />
          {t(INBOX_KEYS.thread.viewAudience)}
        </Button>
        {canTake ? (
          <Button
            type="button"
            onClick={() => take.mutate(conversation)}
            isLoading={take.isPending}
            data-testid={INBOX_TEST_IDS.take}
            className="min-h-10 gap-2 rounded-xl"
          >
            <Plus aria-hidden />
            {takeLabel}
          </Button>
        ) : null}
        {canRelease ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => release.mutate(conversation)}
            isLoading={release.isPending}
            data-testid={INBOX_TEST_IDS.release}
            className="min-h-10 rounded-xl"
          >
            {t(INBOX_KEYS.thread.release)}
          </Button>
        ) : null}
      </div>
      <div className="flex flex-none items-center gap-1.5 md:hidden">
        {canTake ? (
          <Button
            type="button"
            onClick={() => take.mutate(conversation)}
            isLoading={take.isPending}
            className="min-h-10 gap-1.5 rounded-xl"
          >
            <Plus aria-hidden />
            {takeLabel}
          </Button>
        ) : null}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon-lg"
              aria-label={t(INBOX_KEYS.thread.more)}
              data-testid={INBOX_TEST_IDS.more}
            >
              <MoreHorizontal aria-hidden />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            aria-label={t(INBOX_KEYS.thread.menu)}
            // Over the phone thread layer (z-[55] in InboxLayout).
            className="z-[60] min-w-52 rounded-2xl p-1.5"
          >
            <DropdownMenuItem onSelect={openAudience}>
              <User aria-hidden />
              {t(INBOX_KEYS.thread.viewAudience)}
            </DropdownMenuItem>
            {canRelease ? (
              <DropdownMenuItem onSelect={() => release.mutate(conversation)}>
                <X aria-hidden />
                {t(INBOX_KEYS.thread.release)}
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem
              data-testid={INBOX_TEST_IDS.markUnread}
              onSelect={() => {
                markUnread.mutate(conversation);
                onBack();
              }}
            >
              <Mail aria-hidden />
              {t(INBOX_KEYS.thread.markUnread)}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
