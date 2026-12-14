import { useNavigate } from '@tanstack/react-router';
import { Trans, useTranslation } from 'react-i18next';

import { FormattedDate } from '@/shared/components/FormattedDate/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  hasPlanSwitch,
  useSettingsEntitlements,
} from '@/shared/components/SettingsModal/hooks/useSettingsEntitlements/index.ts';
import { auditLook } from '@/shared/components/SettingsModal/organization/audit-log/audit-actions.ts';
import {
  type AuditEntry,
  listAuditLog,
} from '@/shared/components/SettingsModal/organization/audit-log/audit-log-api.ts';
import {
  SettingsEmpty,
  SettingsNote,
  SettingsPageBody,
  SettingsPageSection,
  SettingsRow,
  SettingsRows,
  SettingsTile,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { Button } from '@/shared/components/ui/button.tsx';
import { useCan } from '@/shared/hooks/useCan/index.ts';
import { useCursorList } from '@/shared/hooks/useCursorList/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useMembers } from '@/shared/hooks/useMembers/index.ts';
import { Crown, Key, Users, Zap } from '@/shared/icons/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

const L = SETTINGS_KEYS.panels.auditLog;
const AUDIT_SWITCH = 'audit_log';

/**
 * Settings › Audit log (L49; H:7860–7866, D22/D65): on Studio (the `audit_log`
 * entitlement) the workspace's Recent changes from `GET /tenancy/organization/audit-logs`,
 * 50 at a time, each row's look and wording from its action (D65) and "{who} · {when}";
 * on any other plan an upsell (Compare plans for a biller, "ask an owner" otherwise)
 * and a three-row Preview of illustrative rows — never workspace data.
 */
export function OrganizationAuditLogPanel() {
  const entitlements = useSettingsEntitlements();
  const studio = hasPlanSwitch(entitlements.data, AUDIT_SWITCH);
  return (
    <div data-testid="settings-section-audit-log">
      <SettingsSectionHeader section="audit-log" />
      <SettingsPageBody>
        {entitlements.isPending ? <PanelSkeleton testId="audit-log-loading" /> : null}
        {!entitlements.isPending && studio ? <RecentChanges /> : null}
        {!entitlements.isPending && !studio ? <AuditUpsell /> : null}
      </SettingsPageBody>
    </div>
  );
}

/** "{name}" for a member id, "You" for me, "Someone" for anyone not in the loaded list. */
function useActorName() {
  const { t } = useTranslation(SETTINGS_NS);
  const { data: meContext } = useMeContext();
  const members = useMembers();
  return (userId: string | null) => {
    if (!userId) return t(L.someone);
    if (userId === meContext?.user.id) return t(L.you);
    return members.rows.find((member) => member.userId === userId)?.name ?? t(L.someone);
  };
}

function RecentChanges() {
  const { t } = useTranslation(SETTINGS_NS);
  const organizationId = useOrganizationStore((s) => s.organizationId);
  const actorName = useActorName();
  const log = useCursorList<AuditEntry>({
    queryKey: ['settings', 'audit-log', organizationId],
    queryFn: (after) => listAuditLog(after),
    notifyOnError: false,
    enabled: Boolean(organizationId),
  });

  return (
    <SettingsPageSection title={t(L.recentTitle)} data-testid="audit-log-recent">
      {log.isPending ? <PanelSkeleton testId="audit-log-rows-loading" /> : null}
      {log.isError ? (
        <div className="mt-3" data-testid="audit-log-error">
          <RetryError
            message={t(L.loadFailed)}
            onRetry={() => {
              // A failed refetch lands in the query state, which the panel already shows.
              Promise.resolve(log.refetch()).catch(() => undefined);
            }}
            isRetrying={log.isFetching}
          />
        </div>
      ) : null}
      {log.isSuccess && log.rows.length === 0 ? (
        <SettingsEmpty data-testid="audit-log-empty">{t(L.empty)}</SettingsEmpty>
      ) : null}
      {log.rows.length > 0 ? (
        <SettingsRows>
          {log.rows.map((entry) => {
            const look = auditLook(entry.action);
            const title = entry.name
              ? t(L.named, { title: t(look.title), name: entry.name })
              : t(look.title);
            return (
              <SettingsRow
                key={entry.id}
                data-testid="audit-log-row"
                data-action={entry.action}
                tile={<SettingsTile index={look.tone} icon={look.icon} />}
                title={<span dir="auto">{title}</span>}
                sub={
                  <Trans
                    ns={SETTINGS_NS}
                    i18nKey={L.rowSub}
                    values={{ actor: actorName(entry.actorUserId) }}
                    components={{ 1: <FormattedDate value={entry.createdAt} relative /> }}
                  />
                }
              />
            );
          })}
        </SettingsRows>
      ) : null}
      {log.hasNextPage ? (
        <div className="mt-3 flex justify-center">
          <Button
            variant="outline"
            className="rounded-md"
            onClick={() => log.fetchNextPage()}
            isLoading={log.isFetchingNextPage}
            data-testid="audit-log-load-more"
          >
            {t(L.loadMore)}
          </Button>
        </div>
      ) : null}
    </SettingsPageSection>
  );
}

/** Illustrative rows — copy, not data (H:7862, D-settings §4.11). */
const PREVIEW = [
  { icon: Zap, tone: 2, title: L.previewOne, sub: L.previewOneSub },
  { icon: Users, tone: 0, title: L.previewTwo, sub: L.previewTwoSub },
  { icon: Key, tone: 3, title: L.previewThree, sub: L.previewThreeSub },
] as const;

function AuditUpsell() {
  const { t } = useTranslation(SETTINGS_NS);
  const navigate = useNavigate();
  const canBill = useCan({
    permission: 'subscription:manage',
    teamOrganizationOnly: true,
  });
  return (
    <>
      <SettingsPageSection
        title={t(L.upsellTitle)}
        description={t(L.upsellBody)}
        data-testid="audit-log-upsell"
        action={
          canBill ? (
            <Button
              className="min-h-10 rounded-md max-md:w-full"
              onClick={() =>
                void navigate({
                  to: '.',
                  hash: settingsHash('organization', 'billing'),
                  search: (prev) => prev,
                  replace: true,
                })
              }
              data-testid="audit-log-compare"
            >
              <Crown data-icon="inline-start" />
              {t(L.comparePlans)}
            </Button>
          ) : undefined
        }
      >
        {canBill ? null : <SettingsNote>{t(L.askOwner)}</SettingsNote>}
      </SettingsPageSection>
      <SettingsPageSection
        title={t(L.previewTitle)}
        description={t(L.previewBody)}
        data-testid="audit-log-preview"
      >
        <SettingsRows aria-hidden="true">
          {PREVIEW.map((row) => (
            <SettingsRow
              key={row.title}
              tile={<SettingsTile index={row.tone} icon={row.icon} />}
              title={t(row.title)}
              sub={t(row.sub)}
            />
          ))}
        </SettingsRows>
      </SettingsPageSection>
    </>
  );
}
