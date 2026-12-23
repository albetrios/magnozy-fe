import { useParams, useRouter } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { viewerTimeZone } from '@/lib/i18n/viewer-time-zone.ts';
import { atHandle } from '@/shared/api/channel-accounts-contracts.ts';
import { PlaceholderPrecededContext } from '@/shared/components/LazyOverlay/lazy-surface-context.ts';
import { isNotFound } from '@/shared/errors/HttpError.ts';
import { useChannelAccount } from '@/shared/hooks/useChannelAccounts/index.ts';
import { CONTENT_FADE_IN_CLASS } from '@/shared/hooks/useShowAfter/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';

import { BROADCASTS_KEYS, BROADCASTS_NS } from '../../broadcasts.constants.ts';
import { valuesOf } from '../../shared/broadcast-editor-model.ts';
import { hasReport, isEditable, isOnSchedule } from '../../shared/broadcast-status.ts';
import type { Broadcast } from '../../shared/broadcasts-contracts.ts';
import { broadcastReportHref, broadcastsHref } from '../../shared/broadcasts-links.ts';
import {
  BroadcastEditor,
  EditorLoadingSheet,
} from '../../shared/components/BroadcastEditor/index.ts';
import { useBroadcast } from '../../shared/hooks/useBroadcasts/index.ts';
import { useEditorAccess } from '../../shared/hooks/useEditorAccess/index.ts';

/** The editor on a loaded broadcast — its values read once, when it opens. */
function LoadedEditor({
  broadcast,
  onClose,
}: {
  broadcast: Broadcast;
  onClose: () => void;
}) {
  // The broadcast's own account: the shell's pick is per device, and an edit link opened on
  // another account must still name (and check the pause of) the one it sends from.
  const owner = useChannelAccount(broadcast.channel_account_id);
  const timeZone = viewerTimeZone(useLocaleStore((state) => state.timeZone));
  const [initial] = useState(() => valuesOf(broadcast, timeZone));
  return (
    <BroadcastEditor
      testId="broadcast-edit"
      original={broadcast}
      initial={initial}
      accountId={broadcast.channel_account_id}
      handle={atHandle(owner) ?? ''}
      onClose={onClose}
      bodyClassName={CONTENT_FADE_IN_CLASS}
    />
  );
}

/**
 * Whether the editor is open on the broadcast (`isOpen`), and whether it opened on, or saw, it on
 * the schedule (`keepsOpen`): when that one starts or is cancelled meanwhile, the editor stays with
 * the typed words (#17). `fresh` is the broadcast once read for this opening.
 */
function useOpened(broadcastId: string, fresh: Broadcast | undefined) {
  const [opened, setOpened] = useState<{ id: string; onSchedule: boolean } | null>(null);
  const isOpen = opened?.id === broadcastId;
  const keepsOpen = isOpen && opened.onSchedule;
  if (fresh && isEditable(fresh.status)) {
    const onSchedule = isOnSchedule(fresh.status);
    if (!isOpen || (onSchedule && !keepsOpen)) setOpened({ id: broadcastId, onSchedule });
  }
  return { isOpen, keepsOpen };
}

/**
 * The broadcast being edited, from a read made for this opening (a cached copy is not it), and why
 * the editor cannot show it: `missing`, `locked` (it already went out) or `unread` (the read
 * failed). Undefined with none of the three while it is read.
 */
function useEditedBroadcast(broadcastId: string) {
  const query = useBroadcast(broadcastId);
  const failed = query.isFetchedAfterMount && query.isError;
  const isGone = failed && isNotFound(query.error);
  const fresh = query.isFetchedAfterMount && !query.isError ? query.data : undefined;
  const { isOpen, keepsOpen } = useOpened(broadcastId, fresh);
  const read = isOpen ? query.data : fresh;
  // Deleted under the open editor is as good as cancelled: the change can only be kept as a draft.
  const isCancelled = isGone && keepsOpen;
  const broadcast = useMemo<Broadcast | undefined>(
    () => (read && isCancelled ? { ...read, status: 'cancelled' } : read),
    [read, isCancelled],
  );
  const missing = isGone && !keepsOpen;
  const locked = broadcast !== undefined && !isEditable(broadcast.status) && !keepsOpen;
  const unread = failed && !isGone && broadcast === undefined;
  return { broadcast, missing, locked, unread };
}

/**
 * Edit a broadcast (broadcast-editor.md, edit): the editor sheet on a draft
 * or a scheduled one. Viewers are turned back with a toast; a broadcast that
 * already went out opens its report — one that starts, or is cancelled or deleted, while
 * the editor is open leaves it open, with the news in its footer; a missing one returns to
 * the list with a toast. The loading sheet stands until the broadcast is read afresh: a cached
 * copy never opens the editor, nor sends anyone away.
 */
export function EditPage() {
  const { t } = useTranslation(BROADCASTS_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const broadcastId = params.broadcastId ?? '';
  const router = useRouter();
  const { canWrite, close, organizationSlug, searchString } = useEditorAccess();
  const { broadcast, missing, locked, unread } = useEditedBroadcast(broadcastId);

  useEffect(() => {
    if (!(missing || locked)) return;
    if (missing) notify.info(t(BROADCASTS_KEYS.toast.missing));
    const href =
      !missing && broadcast && hasReport(broadcast.status)
        ? broadcastReportHref(organizationSlug, broadcast.id, searchString)
        : broadcastsHref(organizationSlug, searchString);
    void router.navigate({ href, replace: true });
  }, [broadcast, locked, missing, organizationSlug, router, searchString, t]);

  useEffect(() => {
    if (unread) notify.error(t(BROADCASTS_KEYS.editor.loadError));
  }, [unread, t]);

  if (!canWrite || locked || missing || unread) return null;
  if (!broadcast) return <EditorLoadingSheet testId="broadcast-edit" onClose={close} />;
  // The loading sheet always comes first, so the editor takes it over without sliding up again.
  return (
    <PlaceholderPrecededContext value>
      <LoadedEditor broadcast={broadcast} onClose={close} />
    </PlaceholderPrecededContext>
  );
}
