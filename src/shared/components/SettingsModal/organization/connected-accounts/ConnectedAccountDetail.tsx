import { useNavigate } from '@tanstack/react-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
import { RECONNECT_STOP_REASONS } from '@/shared/api/channel-accounts-contracts.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  SettingsConfirm,
  SettingsPageBody,
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsSwitch,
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
import {
  AlertCircle,
  type AppIcon,
  Check,
  ChevronLeft,
  Clock,
  Play,
  Users,
  X,
  Zap,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import {
  type AccountDetail,
  atHandle,
  ERROR_STATUS,
  handleInitials,
  isLastAccount,
  type ReplySettings,
} from './connected-accounts-api.ts';
import {
  useAccountAutomationCounts,
  useAccountDetail,
  useBusinesses,
  useDisconnectAccount,
  usePauseAccount,
  useSaveReplySettings,
  useStartReconnect,
} from './useConnectedAccounts.ts';

const D = SETTINGS_KEYS.panels.connectedAccounts.detail;
const P = SETTINGS_KEYS.panels.connectedAccounts.page;

function useBackToList() {
  const navigate = useNavigate();
  return () =>
    void navigate({
      to: '.',
      hash: settingsHash('organization', 'connected-accounts'),
      search: (prev) => prev,
      replace: true,
    });
}

/**
 * `#settings/organization/connected-accounts/<id>` (L50, D22): one account's status,
 * how it replies and its disconnect. Reached from the admin "…" menu; a direct link
 * for a member shows the same page read-only.
 */
export function ConnectedAccountDetail({
  id,
  renderHeader,
}: {
  id: string;
  renderHeader: (handle: string | null) => ReactNode;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const account = useAccountDetail(id);
  const back = useBackToList();
  return (
    <>
      {renderHeader(account.data ? atHandle(account.data.handle) : null)}
      <SettingsPageBody>
        <Button
          variant="link"
          className="h-9 self-start px-0 font-semibold"
          onClick={back}
          data-testid="connected-detail-back"
        >
          <ChevronLeft data-icon="inline-start" className="rtl:rotate-180" />
          {t(D.back)}
        </Button>
        {account.isPending ? <PanelSkeleton testId="connected-detail-loading" /> : null}
        {account.isError ? (
          <RetryError
            message={t(D.loadFailed)}
            onRetry={() => void account.refetch()}
            isRetrying={account.isFetching}
          />
        ) : null}
        {account.data ? <DetailBody account={account.data} /> : null}
      </SettingsPageBody>
    </>
  );
}

function DetailBody({ account }: { account: AccountDetail }) {
  const { t } = useTranslation(SETTINGS_NS);
  const canManage = useCan({
    permission: 'channel-account:manage',
    teamOrganizationOnly: true,
  });
  const back = useBackToList();
  const disconnect = useDisconnectAccount();
  const businesses = useBusinesses();
  const [confirming, setConfirming] = useState(false);
  const handle = atHandle(account.handle);
  const [checking, setChecking] = useState(false);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  // The list's rule holds here too: the workspace keeps one account (bug 13). The accounts are
  // read now, not from the cache — it may still count one just disconnected here or by someone
  // else — and when they cannot be read there is no telling, so nothing is offered.
  const askDisconnect = async () => {
    setChecking(true);
    const { data: list, isError } = await businesses.refetch();
    if (!mountedRef.current) return;
    setChecking(false);
    if (isError || !list) {
      notify.error(t(P.loadFailed));
      return;
    }
    if (isLastAccount(list)) {
      notify.info(t(P.lastAccount));
      return;
    }
    setConfirming(true);
  };
  return (
    <>
      <StatusSection account={account} canManage={canManage} />
      <RepliesSection account={account} canManage={canManage} />
      {canManage ? (
        <SettingsPageSection
          danger
          title={t(D.dangerTitle, { name: handle })}
          description={t(D.dangerDesc)}
          data-testid="connected-detail-danger"
          action={
            <Button
              variant="outline"
              className="min-h-10 rounded-md max-md:w-full"
              isLoading={checking}
              onClick={() => void askDisconnect()}
              data-testid="connected-detail-disconnect"
            >
              <X data-icon="inline-start" />
              {t(P.menuDisconnect)}
            </Button>
          }
        />
      ) : null}
      <SettingsConfirm
        open={confirming}
        onOpenChange={setConfirming}
        icon={AlertCircle}
        tone={1}
        title={t(P.disconnectTitle, { name: handle })}
        body={t(D.disconnectBody)}
        primaryLabel={t(P.disconnectConfirm)}
        danger
        onPrimary={async () => {
          await disconnect.mutateAsync(account.id);
          notify.success(t(P.disconnected, { name: handle }));
          setConfirming(false);
          back();
        }}
        secondaryLabel={t(P.cancel)}
        testId="connected-detail-disconnect-confirm"
      />
    </>
  );
}

type StatusLook = {
  title: string;
  sub: ReactNode;
  tag: string | null;
  bad: boolean;
  /** Sending is stopped (not the owner's pause): the warning tone of the list's "Needs attention". */
  warn: boolean;
};

/** Pure: the key of the sub line that says why sending is stopped and what to do (bug 12). */
function stopSubKey(stopReason: string | null): string {
  if (stopReason === 'access_off') return D.stopAccessOff;
  if (stopReason !== null && RECONNECT_STOP_REASONS.includes(stopReason)) {
    return D.stopReconnect;
  }
  return D.stopOther;
}

function useStatusLook(account: AccountDetail): StatusLook {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatNumber } = useLocaleFormat();
  const counts = useAccountAutomationCounts(account.id).data;
  const bad =
    account.connectionStatus === ERROR_STATUS ||
    account.connectionStatusOfBusiness === ERROR_STATUS;
  if (bad) {
    return { title: t(D.badTitle), sub: t(D.badSub), tag: t(D.badTag), bad, warn: false };
  }
  if (account.isPaused) {
    return { title: t(D.pausedTitle), sub: t(D.pausedSub), tag: null, bad, warn: false };
  }
  if (account.hasSendingStop) {
    return {
      title: t(D.stopTitle),
      sub: t(stopSubKey(account.stopReason)),
      tag: t(D.stopTag),
      bad,
      warn: true,
    };
  }
  // The profile's last sync (`instagram.profile_synced_at`); an account not synced yet was
  // last read from Instagram when it was connected.
  const ago = formatAgo(account.lastSyncedAt ?? account.connectedAt, formatNumber);
  return {
    title: t(D.okTitle),
    sub:
      counts?.total == null
        ? t(D.okSub, { ago })
        : t(D.okSubLive, {
            ago,
            live: formatNumber(counts.live),
            total: formatNumber(counts.total),
          }),
    tag: t(D.okTag),
    bad,
    warn: false,
  };
}

/** Pure: the status tag's tile tone — blush when broken, butter when sending stopped, else mint. */
function statusTone(look: StatusLook): number {
  if (look.bad) return 1;
  if (look.warn) return 3;
  return 2;
}

function StatusSection({
  account,
  canManage,
}: {
  account: AccountDetail;
  canManage: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const look = useStatusLook(account);
  const reconnect = useStartReconnect();
  const pause = usePauseAccount();
  const handle = atHandle(account.handle);
  const togglePause = async () => {
    const next = !account.isPaused;
    await pause.mutateAsync({ id: account.id, pause: next });
    notify.success(t(next ? P.paused : P.resumed, { name: handle }));
  };
  return (
    <SettingsPageSection title={t(D.status)} data-testid="connected-detail-status">
      <SettingsRows>
        <SettingsRow
          tile={
            <SettingsTile index={0} initials={handleInitials(account.handle)} round />
          }
          title={look.title}
          tags={
            look.tag ? (
              <SettingsTag
                tone={settingsTileTone(statusTone(look))}
                icon={look.bad || look.warn ? AlertCircle : Check}
              >
                {look.tag}
              </SettingsTag>
            ) : null
          }
          sub={look.sub}
          actions={
            canManage ? (
              <>
                <Button
                  variant="outline"
                  className="min-h-10 rounded-md"
                  onClick={() => reconnect.mutate(account.connectionId)}
                  isLoading={reconnect.isPending}
                  data-testid="connected-detail-reconnect"
                >
                  {t(P.reconnect)}
                </Button>
                <Button
                  variant="outline"
                  className="min-h-10 rounded-md"
                  onClick={() => void togglePause()}
                  isLoading={pause.isPending}
                  data-testid="connected-detail-pause"
                >
                  {account.isPaused ? <Play data-icon="inline-start" /> : null}
                  {account.isPaused ? t(D.resume) : t(D.pause)}
                </Button>
              </>
            ) : null
          }
        />
        <AutomationsRow account={account} />
      </SettingsRows>
    </SettingsPageSection>
  );
}

/**
 * "5 automations · Open them on the Automations page." with its Open link (H:7808). Without a full
 * total it counts the live ones — but not while the account is paused: none of them answers.
 */
function AutomationsRow({ account }: { account: AccountDetail }) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const organizationSlug = useOrganizationStore((s) => s.organizationSlug);
  const counts = useAccountAutomationCounts(account.id).data;
  if (!counts || !organizationSlug) return null;
  const count = counts.total ?? (account.isPaused ? null : counts.live);
  return (
    <SettingsRow
      tile={<SettingsTile index={3} icon={Zap} />}
      title={count === null ? t(P.rowAutomationsUnknown) : t(D.automations, { count })}
      sub={t(D.automationsSub)}
      data-testid="connected-detail-automations"
      actions={
        <Button
          variant="outline"
          className="min-h-10 rounded-md"
          onClick={() =>
            void navigate({
              to: '/organization/$organizationSlug/automations',
              params: { organizationSlug },
              hash: '',
            })
          }
          data-testid="connected-detail-automations-open"
        >
          {t(D.automationsOpen)}
        </Button>
      }
    />
  );
}

function SwitchRow({
  icon,
  tone,
  title,
  sub,
  checked,
  disabled,
  onChange,
  testId,
}: {
  icon: AppIcon;
  tone: number;
  title: string;
  sub: string;
  checked: boolean;
  disabled: boolean;
  onChange: (next: boolean) => void;
  testId: string;
}) {
  return (
    <SettingsRow
      className="max-md:min-h-14"
      inlineActions
      tile={<SettingsTile index={tone} icon={icon} />}
      title={title}
      sub={sub}
      actions={
        <SettingsSwitch
          checked={checked}
          disabled={disabled}
          onCheckedChange={onChange}
          aria-label={title}
          data-testid={testId}
        />
      }
    />
  );
}

function RepliesSection({
  account,
  canManage,
}: {
  account: AccountDetail;
  canManage: boolean;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const save = useSaveReplySettings();
  const saveSetting = (settings: Partial<ReplySettings>) =>
    save.mutate(
      { id: account.id, settings },
      { onSuccess: () => notify.success(t(D.saved)) },
    );
  return (
    <SettingsPageSection title={t(D.replies)} data-testid="connected-detail-replies">
      <SettingsRows>
        <SwitchRow
          icon={Check}
          tone={2}
          title={t(D.markSeen)}
          sub={t(D.markSeenSub)}
          checked={account.markSeen}
          disabled={!canManage || save.isPending}
          onChange={(markSeen) => saveSetting({ markSeen })}
          testId="connected-detail-mark-seen"
        />
        <SwitchRow
          icon={Users}
          tone={0}
          title={t(D.handOver)}
          sub={t(D.handOverSub)}
          checked={account.handOver}
          disabled={!canManage || save.isPending}
          onChange={(handOver) => saveSetting({ handOver })}
          testId="connected-detail-hand-over"
        />
        <SwitchRow
          icon={Clock}
          tone={4}
          title={t(D.quietHours)}
          sub={t(D.quietHoursSub)}
          checked={account.quietHours}
          disabled={!canManage || save.isPending}
          onChange={(quietHours) => saveSetting({ quietHours })}
          testId="connected-detail-quiet-hours"
        />
      </SettingsRows>
    </SettingsPageSection>
  );
}
