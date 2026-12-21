import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { LoadMoreRow } from '@/shared/components/LoadMoreRow/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { SwipeRow } from '@/shared/components/SwipeRow/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import { useMyMembershipId } from '@/shared/hooks/useMyMembership/index.ts';
import { Check, Inbox, User, X } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  INBOX_KEYS,
  INBOX_NS,
  INBOX_TEST_IDS,
  INBOX_TOAST_IDS,
} from '../../inbox.constants.ts';
import type { InboxSearch } from '../../inbox.search.ts';
import { assignmentOf } from '../../shared/conversation-format.ts';
import {
  useConversations,
  useMarkConversationRead,
  useReleaseConversation,
  useTakeConversation,
} from '../../shared/hooks/useInbox/index.ts';
import type { Conversation } from '../../shared/inbox-contracts.ts';
import { listNoneBody } from '../../shared/inbox-empty.ts';
import { ConversationRow } from '../ConversationRow/index.ts';

/** The swipe tiles (72px each): Take / Unassign me in lavender, Mark read in mint. */
const SWIPE_TILE =
  'text-caption flex w-18 cursor-pointer flex-col items-center justify-center gap-1 font-semibold [&_svg]:size-5';

/** The first swipe tile's label, by who holds the conversation. */
const SWIPE_TAKE_KEY = {
  me: INBOX_KEYS.thread.release,
  none: INBOX_KEYS.thread.take,
  teammate: INBOX_KEYS.thread.takeOver,
  app: INBOX_KEYS.thread.takeOver,
} as const;

/**
 * The conversation list (inbox.md › Conversation list): newest message first,
 * a load-more for older pages, an empty state per filter, and on phones the
 * swipe tiles — Take / Take over / Unassign me and Mark read (mark unread lives
 * in the thread's ⋯ menu only).
 */
export function ConversationList({
  search,
  activeId,
  onOpen,
  onShowAll,
  handle,
  className,
}: {
  search: InboxSearch;
  activeId: string | undefined;
  onOpen: (conversation: Conversation) => void;
  onShowAll: () => void;
  /** The connected account's "@handle", for the empty inbox's copy. */
  handle?: string | null;
  className?: string;
}) {
  const { t } = useTranslation(INBOX_NS);
  const desktop = useMediaQuery(MEDIA_QUERIES.desktop);
  const canWrite = useCan({ permission: 'contact:update' });
  const myMembershipId = useMyMembershipId();
  const members = useMembers();
  const memberNames = useMemo(
    () => new Map(members.rows.map((member) => [member.id, member.name])),
    [members.rows],
  );
  const list = useConversations(search.filter, search.q);
  const take = useTakeConversation();
  const release = useReleaseConversation();
  const markRead = useMarkConversationRead();
  const filtered = search.filter !== 'all' || search.q.trim() !== '';

  const body = () => {
    if (list.isPending) return <SkeletonRows rows={5} avatar />;
    if (list.isError && list.rows.length === 0) {
      return <RetryError message={t(INBOX_KEYS.list.loadError)} onRetry={list.refetch} />;
    }
    if (list.rows.length === 0) {
      return (
        <EmptyState
          tone="lavender"
          icon={<Inbox />}
          title={t(
            filtered ? INBOX_KEYS.empty.filteredTitle : INBOX_KEYS.empty.listTitle,
          )}
          description={
            filtered ? t(INBOX_KEYS.empty.filteredBody) : listNoneBody(t, handle ?? null)
          }
          action={
            filtered ? (
              <Button
                type="button"
                onClick={onShowAll}
                data-testid={INBOX_TEST_IDS.emptyClear}
              >
                {t(INBOX_KEYS.empty.showAll)}
              </Button>
            ) : undefined
          }
        />
      );
    }
    return (
      <ul className="flex flex-col max-md:gap-3">
        {list.rows.map((conversation) => {
          const assignment = assignmentOf(conversation, myMembershipId);
          const assigneeName = conversation.taken_by_member_id
            ? (memberNames.get(conversation.taken_by_member_id) ?? null)
            : null;
          const takeLabel = t(SWIPE_TAKE_KEY[assignment]);
          return (
            <li key={conversation.id}>
              <SwipeRow
                disabled={desktop}
                className="max-md:rounded-2xl"
                actions={
                  <>
                    {/* Take or Take over depends on who I am (#60): not offered while that loads. */}
                    {myMembershipId === undefined ? null : (
                      <button
                        type="button"
                        tabIndex={-1}
                        className={cn(
                          SWIPE_TILE,
                          'bg-tone-lavender text-tone-lavender-foreground',
                        )}
                        onClick={() => {
                          if (!canWrite) {
                            notify.info(t(INBOX_KEYS.toast.viewerTake), {
                              id: INBOX_TOAST_IDS.viewerTake,
                            });
                            return;
                          }
                          if (assignment === 'me') release.mutate(conversation);
                          else take.mutate(conversation);
                        }}
                      >
                        {assignment === 'me' ? <X aria-hidden /> : <User aria-hidden />}
                        <span>{takeLabel}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      tabIndex={-1}
                      className={cn(SWIPE_TILE, 'bg-tone-mint text-tone-mint-foreground')}
                      onClick={() =>
                        markRead.mutate({
                          id: conversation.id,
                          at: conversation.last_message.at,
                        })
                      }
                    >
                      <Check aria-hidden />
                      <span>{t(INBOX_KEYS.swipe.markRead)}</span>
                    </button>
                  </>
                }
              >
                <ConversationRow
                  conversation={conversation}
                  assignment={assignment}
                  assigneeName={assigneeName}
                  current={conversation.id === activeId}
                  onOpen={onOpen}
                />
              </SwipeRow>
            </li>
          );
        })}
        {list.hasNextPage ? (
          <li>
            <LoadMoreRow
              paging={list}
              label={t(INBOX_KEYS.list.loadMore)}
              testId={INBOX_TEST_IDS.loadMore}
              className="p-3"
            />
          </li>
        ) : null}
      </ul>
    );
  };

  return (
    <section
      aria-label={t(INBOX_KEYS.list.label)}
      data-testid={INBOX_TEST_IDS.list}
      className={cn(
        'md:border-border flex min-h-0 flex-col md:border-e',
        list.isRefreshing && 'opacity-70',
        className,
      )}
    >
      <div className="min-h-0 flex-1 md:overflow-y-auto md:overscroll-contain">
        {body()}
      </div>
    </section>
  );
}
