import { useNavigate } from '@tanstack/react-router';
import type { TFunction } from 'i18next';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  SettingsConfirm,
  SettingsEmpty,
  SettingsNote,
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsTag,
  SettingsTile,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import {
  Building,
  Check,
  InstagramGlyph,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Target,
  TriangleAlert,
  X,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  accountChip,
  type AdAccount,
  atHandle,
  CHIP_TONE,
  type ConnectedAccount,
  ERROR_STATUS,
  handleInitials,
  isLastAccount,
  type MetaBusiness,
} from './connected-accounts-api.ts';
import { RowMenu } from './RowMenu.tsx';
import {
  useAccountAutomationCounts,
  useAdAccounts,
  useBusinesses,
  useDisconnectAccount,
  useDisconnectBusiness,
  usePauseAccount,
  useStartReconnect,
} from './useConnectedAccounts.ts';

const P = SETTINGS_KEYS.panels.connectedAccounts.page;
const MANAGE = 'channel-account:manage';

/** Meta's business settings, where ad access is managed (md: "Manage ad access on Meta"). */
const META_BUSINESS_SETTINGS_URL = 'https://business.facebook.com/settings';

type Pending =
  | { kind: 'account'; account: ConnectedAccount }
  | { kind: 'business'; business: MetaBusiness }
  | null;

/**
 * Settings › Connected accounts (L50, md:settings-connected-accounts.md): the Instagram
 * accounts grouped by Meta business, and the ad accounts of the same login. Owners and
 * admins (`channel-account:manage`) get the actions and "…" menus; everyone else reads.
 */
export function ConnectedAccountsList() {
  const businesses = useBusinesses();
  return (
    <>
      <InstagramSection
        businesses={businesses.data ?? []}
        isPending={businesses.isPending}
        isError={businesses.isError}
        isFetching={businesses.isFetching}
        onRetry={() => void businesses.refetch()}
      />
      {businesses.data ? <AdsSection businesses={businesses.data} /> : null}
    </>
  );
}

function useConnectHref() {
  const slug = useOrganizationStore((s) => s.organizationSlug);
  return slug ? `/organization/${slug}/connect` : null;
}

function InstagramSection({
  businesses,
  isPending,
  isError,
  isFetching,
  onRetry,
}: {
  businesses: MetaBusiness[];
  isPending: boolean;
  isError: boolean;
  isFetching: boolean;
  onRetry: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const canManage = useCan({ permission: MANAGE, teamOrganizationOnly: true });
  const connectHref = useConnectHref();
  const [pending, setPending] = useState<Pending>(null);
  const disconnectAccount = useDisconnectAccount();
  const disconnectBusiness = useDisconnectBusiness();

  const askDisconnectAccount = (account: ConnectedAccount) => {
    if (isLastAccount(businesses)) {
      notify.info(t(P.lastAccount));
      return;
    }
    setPending({ kind: 'account', account });
  };
  const askDisconnectBusiness = (business: MetaBusiness) => {
    if (businesses.length <= 1) {
      notify.info(t(P.lastBusiness));
      return;
    }
    setPending({ kind: 'business', business });
  };

  return (
    <SettingsPageSection
      title={t(P.igTitle)}
      description={canManage ? t(P.igDescAdmin) : t(P.igDescMember)}
      data-testid="connected-instagram"
      action={
        canManage && connectHref ? (
          <Button
            className="min-h-10 rounded-md max-md:w-full"
            onClick={() => void navigate({ href: connectHref })}
            data-testid="connected-connect-more"
          >
            <Plus data-icon="inline-start" />
            {t(P.connectMore)}
          </Button>
        ) : undefined
      }
    >
      <MetaCheckLine
        businesses={businesses}
        isFetching={isFetching}
        onRefresh={onRetry}
      />
      {isPending ? <PanelSkeleton testId="connected-loading" /> : null}
      {isError ? (
        <div className="mt-3" data-testid="connected-error">
          <RetryError
            message={t(P.loadFailed)}
            onRetry={onRetry}
            isRetrying={isFetching}
          />
        </div>
      ) : null}
      {!isPending && !isError && businesses.length === 0 ? (
        <SettingsEmpty data-testid="connected-empty">{t(P.empty)}</SettingsEmpty>
      ) : null}
      {businesses.map((business) => (
        <BusinessBlock
          key={business.id}
          business={business}
          canManage={canManage}
          onDisconnectAccount={askDisconnectAccount}
          onDisconnectBusiness={askDisconnectBusiness}
        />
      ))}
      {canManage ? null : <SettingsNote>{t(P.memberNote)}</SettingsNote>}

      <SettingsConfirm
        open={pending?.kind === 'account'}
        onOpenChange={(open) => !open && setPending(null)}
        title={t(P.disconnectTitle, {
          name: pending?.kind === 'account' ? pending.account.name : '',
        })}
        body={t(P.disconnectBody)}
        primaryLabel={t(P.disconnectConfirm)}
        danger
        onPrimary={async () => {
          if (pending?.kind !== 'account') return;
          const { account } = pending;
          await disconnectAccount.mutateAsync(account.id);
          notify.success(t(P.disconnected, { name: account.name }));
          setPending(null);
        }}
        secondaryLabel={t(P.cancel)}
        testId="connected-disconnect-confirm"
      />
      <SettingsConfirm
        open={pending?.kind === 'business'}
        onOpenChange={(open) => !open && setPending(null)}
        title={businessConfirmTitle(t, pending)}
        body={t(P.bizBody, {
          names:
            pending?.kind === 'business'
              ? pending.business.accounts
                  .map((account) => atHandle(account.name))
                  .join(', ')
              : '',
        })}
        primaryLabel={t(P.bizConfirm)}
        danger
        onPrimary={async () => {
          if (pending?.kind !== 'business') return;
          await disconnectBusiness.mutateAsync(pending.business.id);
          notify.success(t(P.bizGone));
          setPending(null);
        }}
        secondaryLabel={t(P.cancel)}
        testId="connected-business-disconnect-confirm"
      />
    </SettingsPageSection>
  );
}

/** The business disconnect confirm's title: the business by name once Meta has answered it. */
function businessConfirmTitle(
  t: TFunction<typeof SETTINGS_NS>,
  pending: Pending,
): string {
  const name = pending?.kind === 'business' ? pending.business.name : null;
  return name ? t(P.bizTitleNamed, { name }) : t(P.bizTitle);
}

/**
 * The Meta check line (`role="status"`): the server's own daily check (`last_check_error`)
 * — opening the page re-reads the list, never Meta itself (no live check endpoint).
 */
function MetaCheckLine({
  businesses,
  isFetching,
  onRefresh,
}: {
  businesses: MetaBusiness[];
  isFetching: boolean;
  onRefresh: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const failed = businesses.some((business) => business.lastCheckError);
  let line = t(P.checkOk);
  let Icon = Check;
  if (isFetching) {
    line = t(P.checking);
    Icon = RefreshCw;
  } else if (failed) {
    line = t(P.checkFail);
    Icon = TriangleAlert;
  }
  return (
    <output
      aria-live="polite"
      className="text-muted-foreground mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem] leading-snug"
      data-testid="connected-meta-check"
    >
      <span className="inline-flex min-w-0 items-center gap-1.5">
        <Icon className="size-3.5 flex-none" aria-hidden />
        {line}
      </span>
      {isFetching ? null : (
        <Button
          variant="link"
          className="text-link hover:text-link-hover h-8 px-0.5 text-[0.8125rem] font-semibold underline decoration-[1.5px] underline-offset-3 hover:decoration-2"
          onClick={onRefresh}
          data-testid="connected-meta-refresh"
        >
          {t(P.refresh)}
        </Button>
      )}
    </output>
  );
}

/** Who connected a business, by first name as the design writes it ("Connected by Nora"). */
function useMemberName() {
  const { t } = useTranslation(SETTINGS_NS);
  const members = useMembers();
  return (userId: string | null) => {
    const name = members.rows.find((member) => member.userId === userId)?.name;
    if (!name) return t(P.someone);
    const first = name.includes('@') ? name : name.split(' ')[0];
    // A name that starts with a space has an empty first word: show the whole name then.
    if (!first) return name;
    return first;
  };
}

function BusinessBlock({
  business,
  canManage,
  onDisconnectAccount,
  onDisconnectBusiness,
}: {
  business: MetaBusiness;
  canManage: boolean;
  onDisconnectAccount: (account: ConnectedAccount) => void;
  onDisconnectBusiness: (business: MetaBusiness) => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const memberName = useMemberName();
  const { formatDate } = useLocaleFormat();
  const reconnect = useStartReconnect();
  const broken = business.status === ERROR_STATUS;
  const empty = business.accounts.length === 0;
  const chip = broken ? t(P.chipBusinessBad) : t(P.chipBusinessOk);
  const label = business.name ?? t(P.business);
  return (
    <SettingsRows className="mt-2" data-testid="connected-business">
      <SettingsRow
        inlineActions
        tile={<SettingsTile index={broken ? 3 : 0} icon={Building} />}
        title={label}
        tags={
          empty ? null : (
            <SettingsTag tone={settingsTileTone(broken ? 3 : 2)} dot>
              {chip}
            </SettingsTag>
          )
        }
        sub={
          empty
            ? t(P.businessNone)
            : t(P.businessSub, {
                name: memberName(business.connectedByUserId),
                date: formatDate(business.connectedAt, {
                  day: 'numeric',
                  month: 'short',
                }),
              })
        }
        actions={
          canManage ? (
            <>
              {broken ? (
                <Button
                  className="min-h-10 rounded-md"
                  onClick={() => reconnect.mutate(business.id)}
                  isLoading={reconnect.isPending}
                  data-testid="connected-business-reconnect"
                >
                  {t(P.reconnect)}
                </Button>
              ) : null}
              <RowMenu
                label={t(P.more, { name: label })}
                title={label}
                testId="connected-business-menu"
                items={[
                  {
                    label: t(P.reconnect),
                    icon: RefreshCw,
                    onSelect: () => reconnect.mutate(business.id),
                    testId: 'connected-business-menu-reconnect',
                  },
                  {
                    label: t(P.menuShareMore),
                    icon: Plus,
                    onSelect: () => reconnect.mutate(business.id),
                    testId: 'connected-business-menu-share',
                  },
                  {
                    label: t(P.menuDisconnectBusiness),
                    icon: X,
                    danger: true,
                    onSelect: () => onDisconnectBusiness(business),
                    testId: 'connected-business-menu-disconnect',
                  },
                ]}
              />
            </>
          ) : null
        }
      />
      {business.accounts.map((account) => (
        <AccountRow
          key={account.id}
          account={account}
          business={business}
          canManage={canManage}
          onDisconnect={onDisconnectAccount}
        />
      ))}
    </SettingsRows>
  );
}

/**
 * The avatar: initials on the account's tone with the Instagram badge — the design's
 * `fwAcctAv` (40px, upright, 16px initials) with an 18px badge 3px past its corner.
 */
function AccountAvatar({ name, index }: { name: string; index: number }) {
  return (
    <span className="relative shrink-0">
      <SettingsTile
        index={index}
        initials={handleInitials(name)}
        className="size-10 rotate-0 text-base"
      />
      <span
        aria-hidden="true"
        data-slot="pill"
        className="bg-card absolute -end-0.75 -bottom-0.75 inline-flex size-4.5 items-center justify-center rounded-full"
      >
        <InstagramGlyph className="size-3" />
      </span>
    </span>
  );
}

/**
 * An account row's sub (md row.sub): "{Display} · {N followers} · {N automations}" —
 * followers only when known, automations "—" until counted (D111). While the account is paused it
 * says so in the automations' place (AU-S1): a number there reads as automations at work.
 */
function useAccountRowSummary(account: ConnectedAccount): string {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatNumber } = useLocaleFormat();
  const total = useAccountAutomationCounts(account.id).data?.total ?? null;
  const { followers } = account;
  const parts = [account.name];
  if (followers !== null) {
    parts.push(
      t(P.rowFollowers, { count: followers, formatted: formatNumber(followers) }),
    );
  }
  const automations = () => {
    if (account.isPaused)
      return t(SETTINGS_KEYS.panels.connectedAccounts.detail.pausedSub);
    if (total === null) return t(P.rowAutomationsUnknown);
    return t(P.rowAutomations, { count: total, formatted: formatNumber(total) });
  };
  parts.push(automations());
  return parts.join(' · ');
}

function AccountRow({
  account,
  business,
  canManage,
  onDisconnect,
}: {
  account: ConnectedAccount;
  business: MetaBusiness;
  canManage: boolean;
  onDisconnect: (account: ConnectedAccount) => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const pause = usePauseAccount();
  const reconnect = useStartReconnect();
  const chip = accountChip(account, business.status);
  const summary = useAccountRowSummary(account);
  const sub = chip === 'stopped' ? t(P.subStopped) : summary;

  const openDetail = () =>
    void navigate({
      to: '.',
      hash: settingsHash('organization', 'connected-accounts', account.id),
      search: (prev) => prev,
      replace: true,
    });

  const togglePause = async () => {
    const next = !account.isPaused;
    await pause.mutateAsync({ id: account.id, pause: next });
    notify.success(t(next ? P.paused : P.resumed, { name: account.name }));
  };

  return (
    <SettingsRow
      className="ms-5"
      inlineActions
      data-testid="connected-account"
      data-chip={chip}
      tile={<AccountAvatar name={account.name} index={CHIP_TONE[chip] + 1} />}
      title={
        <button
          type="button"
          dir="auto"
          className="hover:underline focus-visible:underline"
          aria-label={t(P.openDetail, { name: account.name })}
          onClick={openDetail}
          data-testid="connected-account-open"
        >
          {account.name}
        </button>
      }
      tags={
        <SettingsTag tone={settingsTileTone(CHIP_TONE[chip])} dot>
          {t(P.chip[chip])}
        </SettingsTag>
      }
      sub={sub}
      actions={
        canManage ? (
          <RowMenu
            label={t(P.more, { name: account.name })}
            title={account.name}
            testId="connected-account-menu"
            items={[
              {
                label: account.isPaused ? t(P.menuResume) : t(P.menuPause),
                icon: account.isPaused ? Play : Pause,
                onSelect: () => void togglePause(),
                testId: 'connected-account-menu-pause',
              },
              {
                label: t(P.reconnect),
                icon: RefreshCw,
                onSelect: () => reconnect.mutate(business.id),
                testId: 'connected-account-menu-reconnect',
              },
              {
                label: t(P.menuReplies),
                icon: Settings,
                onSelect: openDetail,
                testId: 'connected-account-menu-replies',
              },
              {
                label: t(P.menuDisconnect),
                icon: X,
                danger: true,
                onSelect: () => onDisconnect(account),
                testId: 'connected-account-menu-disconnect',
              },
            ]}
          />
        ) : null
      }
    />
  );
}

/**
 * Ad accounts (md: Ad accounts card): the first connection with `ads_read` lists its ad
 * accounts live from Meta; without one, the Allow-ads card (a reconnect asking for it).
 */
function AdsSection({ businesses }: { businesses: MetaBusiness[] }) {
  const { t } = useTranslation(SETTINGS_NS);
  const canManage = useCan({ permission: MANAGE, teamOrganizationOnly: true });
  const reconnect = useStartReconnect();
  const withAds = businesses.find((business) => business.hasAdsAccess) ?? null;
  const target = businesses.find((business) => business.status !== ERROR_STATUS) ?? null;
  const ads = useAdAccounts(withAds?.id ?? null, Boolean(withAds));
  if (businesses.length === 0) return null;

  return (
    <SettingsPageSection
      title={t(P.adsTitle)}
      description={withAds ? t(P.adsDescOn) : t(P.adsDescOff)}
      data-testid="connected-ads"
    >
      {withAds ? (
        <AdRows
          businessName={withAds.name}
          ads={ads.data ?? []}
          isPending={ads.isPending}
          isError={ads.isError}
          onRetry={() => void ads.refetch()}
        />
      ) : (
        <div
          data-slot="card"
          className="mt-3 flex flex-wrap items-center gap-3 rounded-lg border-[1.5px] border-dashed p-4 text-sm font-semibold"
        >
          <span className="min-w-0 flex-1 basis-52">{t(P.adsCard)}</span>
          {canManage && target ? (
            <Button
              className="min-h-10 rounded-md max-md:w-full"
              onClick={() => reconnect.mutate(target.id)}
              isLoading={reconnect.isPending}
              data-testid="connected-ads-allow"
            >
              {reconnect.isPending ? t(P.adsGoing) : t(P.adsAllow)}
            </Button>
          ) : null}
        </div>
      )}
      {!withAds && !canManage ? <SettingsNote>{t(P.adsMemberNote)}</SettingsNote> : null}
    </SettingsPageSection>
  );
}

function AdRows({
  businessName,
  ads,
  isPending,
  isError,
  onRetry,
}: {
  businessName: string | null;
  ads: AdAccount[];
  isPending: boolean;
  isError: boolean;
  onRetry: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatNumber } = useLocaleFormat();
  const adUsage = (ad: AdAccount) => {
    const used = ad.automationsCount;
    const business = businessName ?? t(P.business);
    return used > 0
      ? t(P.adUsed, { count: used, formatted: formatNumber(used), business })
      : t(P.adUnused, { business });
  };
  if (isPending) return <PanelSkeleton testId="connected-ads-loading" />;
  if (isError) {
    return (
      <div className="mt-3">
        <RetryError message={t(P.adsLoadFailed)} onRetry={onRetry} />
      </div>
    );
  }
  if (ads.length === 0) {
    return (
      <SettingsEmpty data-testid="connected-ads-empty">{t(P.adsEmpty)}</SettingsEmpty>
    );
  }
  return (
    <>
      <SettingsRows className="mt-2">
        {ads.map((ad) => (
          <SettingsRow
            key={ad.id}
            data-testid="connected-ad-account"
            // The design's ad accounts all wear the blush target tile.
            tile={<SettingsTile index={1} icon={Target} />}
            title={<span dir="auto">{ad.name}</span>}
            tags={
              <SettingsTag tone={ad.isActive ? settingsTileTone(2) : undefined} dot>
                {ad.isActive ? t(P.adActive) : t(P.adDisabled)}
              </SettingsTag>
            }
            sub={adUsage(ad)}
          />
        ))}
      </SettingsRows>
      <Button variant="link" asChild className="mt-2 h-9 px-0 font-semibold">
        <a
          href={META_BUSINESS_SETTINGS_URL}
          target="_blank"
          rel="noreferrer noopener"
          data-testid="connected-ads-manage"
        >
          {t(P.adsManage)}
        </a>
      </Button>
    </>
  );
}
