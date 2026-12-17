import { useNavigate, useParams, useSearch } from '@tanstack/react-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { PlaceholderPrecededContext } from '@/shared/components/LazyOverlay/lazy-surface-context.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import { SkeletonRows } from '@/shared/components/SkeletonRows/index.ts';
import { notifyError } from '@/shared/errors/errorHandler.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import {
  CONTENT_FADE_IN_CLASS,
  useShowAfter,
} from '@/shared/hooks/useShowAfter/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { automationKeys, deleteAutomation } from '../../shared/automation-api.ts';
import { automationHrefs, NEW_AUTOMATION_ID } from '../../shared/automation-hrefs.ts';
import { BuilderSheet } from './components/BuilderSheet/index.ts';
import { getAutomation } from './edit.api.ts';
import { BUILDER_KEYS as KEYS, BUILDER_NS, BUILDER_TEST_IDS } from './edit.constants.ts';
import type { AutomationDetail } from './edit.contracts.ts';
import { validateEditSearch } from './edit.search.ts';
import { seedValuesOf } from './edit.seed.ts';

/** The connected account's id and handle for the sheet (none while it loads). */
function accountProps(current: { id: string; handle: string } | null | undefined) {
  return { channelAccountId: current?.id ?? null, handle: current?.handle ?? null };
}

/**
 * `ORG/automations/$automationId/edit` (L26–L29): the builder over the list. `new` is a fresh
 * draft from the picker (`?start=`), saved for the first time by its first Save; any other id
 * loads the saved automation. Closing goes back to the list.
 */
export function EditPage() {
  const { t } = useTranslation(BUILDER_NS);
  const navigate = useNavigate();
  const { automationId = NEW_AUTOMATION_ID } = useParams({ strict: false });
  const search = validateEditSearch(useSearch({ strict: false }));
  const slug = useOrganizationStore((state) => state.organizationSlug);
  const base = `/organization/${slug ?? ''}`;
  const account = useChannelAccounts();
  const isNew = automationId === NEW_AUTOMATION_ID;
  const canWrite = useCan({
    permission: isNew ? 'automation:create' : 'automation:update',
  });

  const query = useAppQuery({
    queryKey: automationKeys.one(automationId),
    queryFn: () => getAutomation(automationId),
    enabled: !isNew,
    notifyOnError: false,
  });
  const seedValues = useMemo(() => seedValuesOf(search.start, t), [search.start, t]);
  // The loading sheet already slid up when the automation was not in the cache: the builder
  // that replaces it takes over that frame instead of sliding up (and fading the scrim) again.
  const [loadingSheetShown] = useState(() => !(isNew || query.data));

  const backToList = () => void navigate({ href: automationHrefs.list(base) });
  const onSaved = (saved: AutomationDetail, created: boolean) => {
    if (created)
      void navigate({ href: automationHrefs.edit(base, saved.id), replace: true });
  };
  const discardCopy = async () => {
    try {
      await deleteAutomation(automationId);
      notify.success(t(KEYS.toast.copyDiscarded));
      backToList();
    } catch (error) {
      notifyError(error);
    }
  };

  if (!(isNew || query.data)) {
    return (
      <LoadingSheet
        failed={query.isError}
        retrying={query.isFetching}
        onRetry={() => void query.refetch()}
        onClose={backToList}
      />
    );
  }

  const detail = isNew ? null : (query.data ?? null);
  return (
    <PlaceholderPrecededContext value={loadingSheetShown}>
      <BuilderSheet
        key={detail?.id ?? NEW_AUTOMATION_ID}
        detail={detail}
        initialValues={detail?.values ?? seedValues}
        {...accountProps(account.current)}
        isCopy={search.copy === true}
        canWrite={canWrite}
        onClose={backToList}
        onSaved={onSaved}
        onDiscardCopy={() => void discardCopy()}
        bodyClassName={loadingSheetShown ? CONTENT_FADE_IN_CLASS : undefined}
      />
    </PlaceholderPrecededContext>
  );
}

function LoadingSheet({
  failed,
  retrying,
  onRetry,
  onClose,
}: {
  failed: boolean;
  retrying: boolean;
  onRetry: () => void;
  onClose: () => void;
}) {
  const { t } = useTranslation(BUILDER_NS);
  // A fast load never shows the skeleton: the frame opens empty and the builder fills it.
  const showSkeleton = useShowAfter();
  return (
    <BottomSheet open onOpenChange={(open) => (open ? undefined : onClose())}>
      <BottomSheetContent
        size="wide"
        data-testid={BUILDER_TEST_IDS.sheet}
        aria-describedby={undefined}
        // The builder's own frame, to the pixel, so nothing moves when it takes over.
        className="h-[min(92dvh,56.25rem)] overflow-clip p-6 max-md:h-dvh max-md:max-h-dvh! max-md:rounded-none! md:data-[vaul-drawer-direction=bottom]:max-h-[92dvh]"
      >
        <BottomSheetTitle className="sr-only">{t(KEYS.aria)}</BottomSheetTitle>
        {failed ? (
          <RetryError
            message={t(KEYS.load.error)}
            onRetry={onRetry}
            isRetrying={retrying}
          />
        ) : null}
        {!failed && showSkeleton ? (
          <SkeletonRows
            rows={5}
            shimmer
            label={t(KEYS.load.loading)}
            rowClassName="h-20"
          />
        ) : null}
      </BottomSheetContent>
    </BottomSheet>
  );
}
