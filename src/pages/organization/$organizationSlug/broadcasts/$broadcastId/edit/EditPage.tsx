import { useParams, useRouter } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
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
  fadeIn,
}: {
  broadcast: Broadcast;
  onClose: () => void;
  fadeIn: boolean;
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
      bodyClassName={fadeIn ? CONTENT_FADE_IN_CLASS : undefined}
    />
  );
}

/**
 * Edit a broadcast (broadcast-editor.md, edit): the editor sheet on a draft
 * or a scheduled one. Viewers are turned back with a toast; a broadcast that
 * already went out opens its report — one that starts while the editor is open
 * leaves it open, with the start in its footer; a missing one returns to the list with
 * a toast.
 */
export function EditPage() {
  const { t } = useTranslation(BROADCASTS_NS);
  const params: Record<string, string | undefined> = useParams({ strict: false });
  const broadcastId = params.broadcastId ?? '';
  const router = useRouter();
  const { canWrite, close, organizationSlug, searchString } = useEditorAccess();
  const query = useBroadcast(broadcastId);
  const broadcast = query.data;
  // Not in the cache on arrival: the loading sheet opens first and the editor takes it over.
  const [loadingShown] = useState(() => query.data === undefined);
  // The broadcast this editor opened on while it was on the schedule: when it starts (or is
  // cancelled) meanwhile, the editor stays with the typed words and says so (#17).
  const [scheduledId, setScheduledId] = useState<string | null>(null);
  if (broadcast && isOnSchedule(broadcast.status) && scheduledId !== broadcast.id) {
    setScheduledId(broadcast.id);
  }
  const missing = query.isError && isNotFound(query.error);
  const locked =
    broadcast !== undefined &&
    !isEditable(broadcast.status) &&
    scheduledId !== broadcast.id;

  useEffect(() => {
    if (!(missing || locked)) return;
    if (missing) notify.info(t(BROADCASTS_KEYS.toast.missing));
    const href =
      broadcast && hasReport(broadcast.status)
        ? broadcastReportHref(organizationSlug, broadcast.id, searchString)
        : broadcastsHref(organizationSlug, searchString);
    void router.navigate({ href, replace: true });
  }, [broadcast, locked, missing, organizationSlug, router, searchString, t]);

  useEffect(() => {
    if (query.isError && !missing) notify.error(t(BROADCASTS_KEYS.editor.loadError));
  }, [query.isError, missing, t]);

  if (!canWrite || locked || missing) return null;
  if (!broadcast) {
    return query.isError ? null : (
      <EditorLoadingSheet testId="broadcast-edit" onClose={close} />
    );
  }
  return (
    <PlaceholderPrecededContext value={loadingShown}>
      <LoadedEditor broadcast={broadcast} onClose={close} fadeIn={loadingShown} />
    </PlaceholderPrecededContext>
  );
}
