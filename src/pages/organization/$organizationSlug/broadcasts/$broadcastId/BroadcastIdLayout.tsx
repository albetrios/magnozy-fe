import { Outlet, useChildMatches, useParams, useRouter } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { isNotFound } from '@/shared/errors/HttpError.ts';
import { useChannelAccount } from '@/shared/hooks/useChannelAccounts/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../broadcasts.constants.ts';
import { broadcastsSearchString } from '../broadcasts.search.ts';
import { hasReport } from '../shared/broadcast-status.ts';
import {
  broadcastReportHref,
  broadcastsHref,
  recipientChatHref,
} from '../shared/broadcasts-links.ts';
import { SendingStopNote } from '../shared/components/SendingStopNote/index.ts';
import {
  useBroadcast,
  useBroadcastRecipients,
} from '../shared/hooks/useBroadcasts/index.ts';
import { useBroadcastsSearch } from '../shared/hooks/useBroadcastsSearch/index.ts';
import { ReportSheet } from './components/ReportSheet/index.ts';

/**
 * The broadcast a report shows, and why there is none: `missing`, `noReport` (its status has none)
 * or `unread` (the read failed). Undefined with none of the three while it is read.
 */
function useReport(broadcastId: string) {
  const query = useBroadcast(broadcastId);
  // The cached copy may be old: it draws a report it already has, but only a fresh read sends the
  // reader back to the list.
  const isFresh = query.isFetchedAfterMount;
  const broadcast = query.data && hasReport(query.data.status) ? query.data : undefined;
  const failed = isFresh && query.isError;
  const missing = failed && isNotFound(query.error);
  const noReport =
    isFresh && !failed && query.data !== undefined && broadcast === undefined;
  return { broadcast, missing, noReport, unread: failed && !missing };
}

/** The report itself: the broadcast, its recipients, the URL's filter. */
function BroadcastReport() {
  const { t } = useTranslation(BROADCASTS_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const organizationSlug = params.organizationSlug ?? '';
  const router = useRouter();
  const { search, searchString, setSearch } = useBroadcastsSearch();
  const { broadcast, missing, noReport, unread } = useReport(params.broadcastId ?? '');
  const recipients = useBroadcastRecipients(broadcast);
  // The broadcast's own account: a report's link may open while another one is picked. None once it
  // is disconnected: the report then names no account rather than another one.
  const account = useChannelAccount(broadcast?.channel_account_id ?? null);
  const listHref = broadcastsHref(
    organizationSlug,
    broadcastsSearchString({ ...search, recipientFilter: 'all' }),
  );

  useEffect(() => {
    if (!(missing || noReport)) return;
    if (missing) notify.info(t(BROADCASTS_KEYS.toast.missing));
    void router.navigate({ href: listHref, replace: true });
  }, [listHref, missing, noReport, router, t]);
  useEffect(() => {
    if (unread) notify.error(t(BROADCASTS_KEYS.report.error));
  }, [unread, t]);

  if (noReport || missing) return null;
  // The owner's pause comes first (D15), so a stop waits until the account is known.
  const sendingStop =
    account && !account.isPaused ? (broadcast?.sending_stop ?? null) : null;
  return (
    <ReportSheet
      testId="broadcast-report"
      broadcast={broadcast}
      handle={atHandle(account)}
      holdNote={
        sendingStop && broadcast ? (
          <SendingStopNote
            stop={sendingStop}
            handle={atHandle(account)}
            organizationSlug={organizationSlug}
            returnHref={broadcastReportHref(organizationSlug, broadcast.id, searchString)}
          />
        ) : null
      }
      recipients={recipients.data}
      recipientsError={recipients.isError}
      onRetryRecipients={() => void recipients.refetch()}
      filter={search.recipientFilter}
      onFilterChange={(recipientFilter) => setSearch({ recipientFilter })}
      onOpenChat={(recipient) =>
        void router.navigate({ href: recipientChatHref(organizationSlug, recipient) })
      }
      onClose={() => void router.navigate({ href: listHref })}
    />
  );
}

/**
 * `$broadcastId/` — the report of a sending or sent broadcast, or of one waiting for chats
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
