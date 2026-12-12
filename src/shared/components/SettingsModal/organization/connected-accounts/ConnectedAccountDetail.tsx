import { useNavigate } from '@tanstack/react-router';
import { type ReactNode, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { FormattedDate } from '@/shared/components/FormattedDate/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  SettingsConfirm,
  SettingsPageBody,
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
import { Switch } from '@/shared/components/ui/switch.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import {
  type AppIcon,
  Check,
  ChevronLeft,
  Clock,
  Pause,
  Play,
  RefreshCw,
  TriangleAlert,
  Users,
  X,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { type AccountDetail, ERROR_STATUS } from './connected-accounts-api.ts';
import {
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
      {renderHeader(account.data ? `@${account.data.handle}` : null)}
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
  const handle = `@${account.handle}`;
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
        icon={TriangleAlert}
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
    sub: (
      <Trans
        ns={SETTINGS_NS}
        i18nKey={D.okSub}
        components={{ 1: <FormattedDate value={account.connectedAt} /> }}
      />
    ),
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
  const handle = `@${account.handle}`;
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
            <SettingsTile
              index={0}
              initials={account.handle.slice(0, 2).toUpperCase()}
              round
            />
          }
          title={look.title}
          tags={
            look.tag ? (
              <SettingsTag
                tone={settingsTileTone(look.bad ? 3 : 2)}
                icon={look.bad ? TriangleAlert : Check}
              >
                {look.tag}
              </SettingsTag>
            ) : null
          }
          sub={look.sub}
          actions={
            canManage ? (
              <>
                {look.bad ? (
                  <Button
                    className="min-h-10 rounded-md"
                    onClick={() => reconnect.mutate(account.connectionId)}
                    isLoading={reconnect.isPending}
                    data-testid="connected-detail-reconnect"
                  >
                    <RefreshCw data-icon="inline-start" />
                    {t(P.reconnect)}
                  </Button>
                ) : null}
                <Button
                  variant="outline"
                  className="min-h-10 rounded-md"
                  onClick={() => void togglePause()}
                  isLoading={pause.isPending}
                  data-testid="connected-detail-pause"
                >
                  {account.isPaused ? (
                    <Play data-icon="inline-start" />
                  ) : (
                    <Pause data-icon="inline-start" />
                  )}
                  {account.isPaused ? t(D.resume) : t(D.pause)}
                </Button>
              </>
            ) : null
          }
        />
      </SettingsRows>
    </SettingsPageSection>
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
      tile={<SettingsTile index={tone} icon={icon} />}
      title={title}
      sub={sub}
      actions={
        <Switch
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
