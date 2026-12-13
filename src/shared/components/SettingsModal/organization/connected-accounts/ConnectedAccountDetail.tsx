import { useNavigate } from '@tanstack/react-router';
import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { formatAgo } from '@/lib/i18n/format-ago.ts';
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
  RefreshCw,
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
} from './connected-accounts-api.ts';
import {
  useAccountAutomationCounts,
  useAccountDetail,
  useDisconnectAccount,
  usePauseAccount,
  useSaveMarkSeen,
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
  const [confirming, setConfirming] = useState(false);
  const handle = atHandle(account.handle);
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
              className="text-destructive min-h-10 rounded-md max-md:w-full"
              onClick={() => setConfirming(true)}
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

type StatusLook = { title: string; sub: ReactNode; tag: string | null; bad: boolean };

function useStatusLook(account: AccountDetail): StatusLook {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatNumber } = useLocaleFormat();
  const counts = useAccountAutomationCounts(account.id).data;
  const bad =
    account.connectionStatus === ERROR_STATUS ||
    account.connectionStatusOfBusiness === ERROR_STATUS;
  if (bad) {
    return { title: t(D.badTitle), sub: t(D.badSub), tag: t(D.badTag), bad };
  }
  if (account.isPaused) {
    return { title: t(D.pausedTitle), sub: t(D.pausedSub), tag: null, bad };
  }
  return {
    title: t(D.okTitle),
    // REPLACE_WITH_API: a `last_synced_at` on GET /api/v1/app/social/channel-accounts/:id —
    // meepzo-be has none, so the connection time stands in for the last sync.
    sub:
      counts?.total == null
        ? t(D.okSub, { ago: formatAgo(account.connectedAt, formatNumber) })
        : t(D.okSubLive, {
            ago: formatAgo(account.connectedAt, formatNumber),
            live: formatNumber(counts.live),
            total: formatNumber(counts.total),
          }),
    tag: t(D.okTag),
    bad,
  };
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
                tone={settingsTileTone(look.bad ? 3 : 2)}
                icon={look.bad ? AlertCircle : Check}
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
                  variant={look.bad ? 'default' : 'outline'}
                  className="min-h-10 rounded-md"
                  onClick={() => reconnect.mutate(account.connectionId)}
                  isLoading={reconnect.isPending}
                  data-testid="connected-detail-reconnect"
                >
                  {look.bad ? <RefreshCw data-icon="inline-start" /> : null}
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
        <AutomationsRow accountId={account.id} />
      </SettingsRows>
    </SettingsPageSection>
  );
}

/** "5 automations · Open them on the Automations page." with its Open link (H:7808). */
function AutomationsRow({ accountId }: { accountId: string }) {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const organizationSlug = useOrganizationStore((s) => s.organizationSlug);
  const counts = useAccountAutomationCounts(accountId).data;
  if (!counts || !organizationSlug) return null;
  const count = counts.total ?? counts.live;
  return (
    <SettingsRow
      tile={<SettingsTile index={4} icon={Zap} />}
      title={t(D.automations, { count })}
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
  const saveMarkSeen = useSaveMarkSeen();
  // REPLACE_WITH_API: PATCH /api/v1/app/social/instagram/accounts/:id/settings
  // { is_hand_over_enabled, is_quiet_hours_enabled } — meepzo-be has neither field
  // (instagram-account-settings.dto.ts); kept on this page only, defaults from the md.
  const [handOver, setHandOver] = useState(true);
  const [quietHours, setQuietHours] = useState(false);
  return (
    <SettingsPageSection title={t(D.replies)} data-testid="connected-detail-replies">
      <SettingsRows>
        <SwitchRow
          icon={Check}
          tone={2}
          title={t(D.markSeen)}
          sub={t(D.markSeenSub)}
          checked={account.markSeen}
          disabled={!canManage || saveMarkSeen.isPending}
          onChange={(enabled) =>
            saveMarkSeen.mutate(
              { id: account.id, enabled },
              { onSuccess: () => notify.success(t(D.saved)) },
            )
          }
          testId="connected-detail-mark-seen"
        />
        <SwitchRow
          icon={Users}
          tone={0}
          title={t(D.handOver)}
          sub={t(D.handOverSub)}
          checked={handOver}
          disabled={!canManage}
          onChange={setHandOver}
          testId="connected-detail-hand-over"
        />
        <SwitchRow
          icon={Clock}
          tone={4}
          title={t(D.quietHours)}
          sub={t(D.quietHoursSub)}
          checked={quietHours}
          disabled={!canManage}
          onChange={setQuietHours}
          testId="connected-detail-quiet-hours"
        />
      </SettingsRows>
    </SettingsPageSection>
  );
}
