import { useNavigate, useSearch } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';

import {
  CONNECT_KEYS as KEYS,
  CONNECT_NS,
  CONNECT_TEST_IDS as IDS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { connectHref, connectReturnOf } from '@/shared/channel-connect/connect-return.ts';
import { CONNECT_PRIMARY_SELECTOR } from '@/shared/channel-connect/connect-styles.ts';
import { ConnectStages } from '@/shared/channel-connect/ConnectStages.tsx';
import { useConnectFlow } from '@/shared/channel-connect/useConnectFlow/index.ts';
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetTitle,
} from '@/shared/components/BottomSheet/index.ts';
import { useChannelAccounts } from '@/shared/hooks/useChannelAccounts/index.ts';
import { X } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { CONNECT_PAGE_TEST_IDS } from './connect.constants.ts';
import { type ConnectStage, validateConnectSearch } from './connect.search.ts';

/** Stages the sheet may close in (C-product §2.4 #4) — never while Meta's login finishes. */
const CLOSABLE: ReadonlySet<ConnectStage> = new Set(['intro', 'choose', 'done', 'error']);

/**
 * `ORG/connect` (L30, D7): connect Instagram accounts through Meta's login in a 560px bottom
 * sheet, full screen up to 640px. The stage is in `?stage=`; Meta returns through
 * `/callback/meta`, which hands `code` + `state` back to the grant stage.
 */
export function ConnectPage() {
  const { t } = useTranslation(CONNECT_NS);
  const navigate = useNavigate();
  const search = validateConnectSearch(useSearch({ strict: false }));
  const slug = useOrganizationStore((state) => state.organizationSlug) ?? '';
  const kind = search.reconnect ? 'reconnect' : 'connect';
  const flow = useConnectFlow({
    search,
    // Trying a failed reconnect again is still a reconnect; the other stages drop the mark.
    stageHref: (stage) =>
      connectHref(slug, stage, search.from, stage === 'error' ? kind : 'connect'),
    returnTo: () => connectReturnOf(slug, search.from, kind),
  });
  const channelAccounts = useChannelAccounts();
  // Unknown until the list loads — or when it failed to load — so the intro never reads
  // "first account" for a workspace that has some (D7).
  const connectedCount =
    channelAccounts.isLoading || channelAccounts.isError
      ? undefined
      : channelAccounts.accounts.filter((account) => account.status !== 'revoked').length;
  // No close while the intro is on its way to Meta ("Taking you to Meta…"), as the design.
  const closable = CLOSABLE.has(flow.stage) && !flow.going;
  const home = `/organization/${slug}/automations`;

  const close = () => void navigate({ href: search.from ?? home });
  const differentLogin = () => {
    notify.info(t(KEYS.intro.differentLoginToast));
    void flow.start();
  };

  return (
    <BottomSheet
      open
      dismissible={closable}
      onOpenChange={(open) => (open || !closable ? undefined : close())}
    >
      <BottomSheetContent
        size="menu"
        fullScreenOnPhone
        data-testid={CONNECT_PAGE_TEST_IDS.sheet}
        aria-describedby={undefined}
        className="min-h-[min(38.75rem,88dvh)] outline-none"
        onOpenAutoFocus={(event) => {
          const primary = (
            event.currentTarget as HTMLElement | null
          )?.querySelector<HTMLElement>(CONNECT_PRIMARY_SELECTOR);
          if (!primary) return;
          event.preventDefault();
          primary.focus();
        }}
      >
        <BottomSheetTitle className="sr-only">{t(KEYS.aria)}</BottomSheetTitle>
        {closable ? (
          <button
            type="button"
            onClick={close}
            aria-label={t(KEYS.close)}
            title={t(KEYS.close)}
            data-testid={IDS.close}
            data-slot="icon-button"
            className="text-muted-foreground hover:bg-muted absolute end-4.5 top-4.5 flex size-10 items-center justify-center rounded-xl border max-sm:size-11"
          >
            <X aria-hidden className="size-4.5" />
          </button>
        ) : null}
        <div className="flex flex-1 flex-col overflow-y-auto px-7 pt-11 pb-[calc(1.75rem+env(safe-area-inset-bottom,0rem))] max-sm:px-4.5">
          <div className="my-auto w-full">
            <ConnectStages
              flow={flow}
              connectedCount={connectedCount}
              onDifferentLogin={differentLogin}
              onOpen={() => void navigate({ href: home })}
              onClose={close}
            />
          </div>
        </div>
      </BottomSheetContent>
    </BottomSheet>
  );
}
