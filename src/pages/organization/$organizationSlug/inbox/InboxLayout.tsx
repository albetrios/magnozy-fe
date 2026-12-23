import { Outlet, useParams, useRouter } from '@tanstack/react-router';
import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { EmptyState } from '@/shared/components/EmptyState/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { MEDIA_QUERIES, useMediaQuery } from '@/shared/hooks/useMediaQuery/index.ts';
import { Inbox } from '@/shared/icons/index.ts';

import { ConversationList } from './components/ConversationList/index.ts';
import { InboxToolbar } from './components/InboxToolbar/index.ts';
import { INBOX_KEYS, INBOX_NS, INBOX_TEST_IDS } from './inbox.constants.ts';
import {
  useConversations,
  useInboxChangesPolling,
} from './shared/hooks/useInbox/index.ts';
import { useInboxSearch } from './shared/hooks/useInboxSearch/index.ts';
import type { Conversation } from './shared/inbox-contracts.ts';
import { noneBody } from './shared/inbox-empty.ts';
import { conversationHref } from './shared/inbox-links.ts';

/**
 * The team inbox (inbox.md): the tools bar over a two-pane card — the
 * conversation list (`minmax(0, 360px)`) and the open conversation, which is
 * the child route `$conversationId/`. Below 768px it is one pane: the list,
 * then the conversation as a full-screen layer over the shell (dock hidden),
 * with a back button to the list. Filter and search live in the URL
 * (`filter`, `q`) and follow the pane, so back lands on the same list.
 */
export function InboxLayout() {
  const { t } = useTranslation(INBOX_NS);
  useInboxChangesPolling();
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const organizationSlug = params.organizationSlug ?? '';
  const conversationId = params.conversationId;
  const open = Boolean(conversationId);
  const router = useRouter();
  const { search, setSearch } = useInboxSearch();
  const isPhone = !useMediaQuery(MEDIA_QUERIES.desktop);
  // The All list (shared cache with the default list): its size is the All
  // count — the counts endpoint has no total — and an empty one means no
  // conversation at all, so the right pane says so instead of "Pick one".
  const all = useConversations('all', '');
  const noConversations = all.isSuccess && all.rows.length === 0;
  const handle = atHandle(useChannelAccounts().current ?? null);

  const openConversation = useCallback(
    (conversation: Conversation) => {
      void router.navigate({
        href: conversationHref(organizationSlug, conversation.id, search),
      });
    },
    [organizationSlug, router, search],
  );

  return (
    <div
      data-testid={INBOX_TEST_IDS.page}
      data-open={open || undefined}
      className="animate-fade-in mx-auto flex min-h-0 w-full max-w-[86.25rem] flex-1 flex-col px-4 [animation-fill-mode:backwards] md:px-6"
    >
      <h1 className="sr-only">{t(INBOX_KEYS.title)}</h1>
      <InboxToolbar
        search={search}
        onChange={setSearch}
        allCount={all.isSuccess ? all.rows.length : undefined}
        allCountMore={all.hasNextPage}
        className={cn(open && 'max-md:hidden')}
      />
      <div
        data-slot="inbox-card"
        // The chat column is `minmax(0,1fr)`, not `1fr`: a long word in the thread or
        // the reply box never widens it past its share and squeezes the list (#54, D10).
        className="md:bg-card md:border-border mb-4 grid min-h-0 flex-1 md:min-h-[28.75rem] md:grid-cols-[minmax(0,22.5rem)_minmax(0,1fr)] md:overflow-hidden md:rounded-2xl md:border"
      >
        <ConversationList
          search={search}
          activeId={conversationId}
          onOpen={openConversation}
          onShowAll={() => setSearch({ filter: 'all', q: '' })}
          handle={handle}
          className={cn(open && 'max-md:hidden')}
        />
        {open ? (
          // `data-hide-dock`: the phone layer covers the shell, so the dock steps
          // aside (index.css). The page frame's fade keeps no fill once it ends —
          // a held animation makes it a stacking context, and this fixed layer
          // would sit under the shell's top bar.
          <div
            data-hide-dock={isPhone || undefined}
            className="animate-fade-in max-md:bg-background max-md:z-thread flex min-h-0 flex-col max-md:fixed max-md:inset-0 max-md:pt-[env(safe-area-inset-top)]"
          >
            <Outlet />
          </div>
        ) : (
          <div className="bg-background hidden min-h-0 flex-col justify-center md:flex">
            {noConversations ? (
              <EmptyState
                tone="lavender"
                icon={<Inbox />}
                title={t(INBOX_KEYS.empty.noneTitle)}
                description={noneBody(t, handle)}
                testId={INBOX_TEST_IDS.noneEmpty}
              />
            ) : (
              <EmptyState
                tone="lavender"
                icon={<Inbox />}
                title={t(INBOX_KEYS.empty.pickTitle)}
                description={t(INBOX_KEYS.empty.pickBody)}
                testId={INBOX_TEST_IDS.pickEmpty}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
