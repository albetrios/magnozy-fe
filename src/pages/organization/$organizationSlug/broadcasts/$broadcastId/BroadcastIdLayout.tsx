import { Outlet, useChildMatches, useParams, useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { isNotFound } from '@/shared/errors/HttpError.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../broadcasts.constants.ts';
import { broadcastsSearchString } from '../broadcasts.search.ts';
import { hasReport } from '../shared/broadcast-status.ts';
import { broadcastsHref, inboxConversationHref } from '../shared/broadcasts-links.ts';
import {
  useBroadcast,
  useBroadcastRecipients,
} from '../shared/hooks/useBroadcasts/index.ts';
import { useBroadcastsSearch } from '../shared/hooks/useBroadcastsSearch/index.ts';
import { ReportSheet } from './components/ReportSheet/index.ts';

/** The report itself: the broadcast, its recipients, the URL's filter. */
function BroadcastReport() {
  const { t } = useTranslation(BROADCASTS_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const organizationSlug = params.organizationSlug ?? '';
  const router = useRouter();
  const { search, setSearch } = useBroadcastsSearch();
  const query = useBroadcast(params.broadcastId ?? '');
  const broadcast = query.data;
  const recipients = useBroadcastRecipients(broadcast);
  const account = useChannelAccounts();
  const listHref = broadcastsHref(
    organizationSlug,
    broadcastsSearchString({ ...search, recipientFilter: 'all' }),
  );
  const missing = query.isError && isNotFound(query.error);
  const noReport = broadcast !== undefined && !hasReport(broadcast.status);

  useEffect(() => {
    if (!(missing || noReport)) return;
    if (missing) notify.info(t(BROADCASTS_KEYS.toast.missing));
    void router.navigate({ href: listHref, replace: true });
  }, [listHref, missing, noReport, router, t]);
  useEffect(() => {
    if (query.isError && !missing) notify.error(t(BROADCASTS_KEYS.report.error));
  }, [missing, query.isError, t]);

  if (noReport || missing) return null;
  return (
    <ReportSheet
      testId="broadcast-report"
      broadcast={broadcast}
      handle={atHandle(account.current)}
      recipients={recipients.data}
      recipientsError={recipients.isError}
      onRetryRecipients={() => void recipients.refetch()}
      filter={search.recipientFilter}
      onFilterChange={(recipientFilter) => setSearch({ recipientFilter })}
      onOpenChat={(conversationId) =>
        void router.navigate({
          href: inboxConversationHref(organizationSlug, conversationId),
        })
      }
      onClose={() => void router.navigate({ href: listHref })}
    />
  );
}

/**
 * `$broadcastId/` — the report of a sending or sent broadcast
 * (broadcast-report.md) as a bottom sheet over the list, and the parent of
 * `edit/`: with the editor open, only the outlet draws. A draft, scheduled
 * or cancelled broadcast has no report and returns to the list; a missing
 * one too, with a toast.
 */
export function BroadcastIdLayout() {
  const childMatches = useChildMatches();
  if (childMatches.length > 0) return <Outlet />;
  return <BroadcastReport />;
}
