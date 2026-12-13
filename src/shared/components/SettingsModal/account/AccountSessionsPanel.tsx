import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import type { Session } from '@/shared/api/session-contracts.ts';
import { FormattedDate } from '@/shared/components/FormattedDate/index.ts';
import { PanelSkeleton } from '@/shared/components/PanelSkeleton/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  SettingsConfirm,
  SettingsEmpty,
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
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { useStepUpGuard } from '@/shared/components/StepUpDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import {
  useRevokeOtherSessions,
  useRevokeSession,
  useSessions,
} from '@/shared/hooks/useSessions/index.ts';
import { Check, Laptop, LogOut, Smartphone } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import { isPhoneSession, sessionTitle } from './account-sessions.ts';

const K = SETTINGS_KEYS.panels.sessions;
/** The design draws both sign-out buttons as plain outline buttons in ink (H:7606–7611). */
const SIGN_OUT_ACTION_CLASS = 'min-h-10 rounded-md';

/**
 * Settings › Sessions (L41; H:7606–7611): one "Signed-in devices" list — this device
 * first with its tag and "Active now", every other with "Last active …" and Sign out
 * (confirm → strong step-up); "Sign out everywhere else" at the head (confirm with the
 * count → strong step-up → `DELETE /auth/me/sessions`).
 */
export function AccountSessionsPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const { data: sessions, isLoading, isError, isFetching, refetch } = useSessions();
  const revoke = useRevokeSession();
  const revokeOthers = useRevokeOtherSessions();
  const [toRevoke, setToRevoke] = useState<Session | null>(null);
  const [othersOpen, setOthersOpen] = useState(false);
  const { guard, isSteppingUp, stepUpDialog } = useStepUpGuard();
  const list = [...(sessions ?? [])].sort(
    (a, b) => Number(b.current) - Number(a.current),
  );
  const others = list.filter((session) => !session.current).length;
  const nameOf = (session: Session) => sessionTitle(session) ?? t(K.deviceFallback);

  const signOutOne = async () => {
    if (!toRevoke) return;
    // Captured now: the step-up re-runs the action after this state may change.
    const { id } = toRevoke;
    await guard(
      async () => {
        await revoke.mutateAsync(id);
        setToRevoke(null);
      },
      {
        allowEmailCode: false,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.signOutOne),
      },
    );
  };

  const signOutOthers = () =>
    guard(
      async () => {
        await revokeOthers.mutateAsync();
        setOthersOpen(false);
        notify.success(t(K.othersDone));
      },
      {
        allowEmailCode: false,
        onError: (error) => notify.error(mapFrontendError(error)),
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.signOutOthers),
      },
    );

  return (
    <section data-testid="settings-account-sessions">
      <SettingsSectionHeader section="sessions" />
      <SettingsPageBody>
        <SettingsPageSection
          title={t(K.listTitle)}
          data-testid="sessions-section"
          action={
            others > 0 ? (
              <Button
                variant="outline"
                className={SIGN_OUT_ACTION_CLASS}
                onClick={() => setOthersOpen(true)}
                disabled={isSteppingUp}
                data-testid="sessions-sign-out-others"
              >
                {t(K.signOutOthers)}
              </Button>
            ) : undefined
          }
        >
          {isLoading ? <PanelSkeleton testId="sessions-loading" /> : null}
          {isError ? (
            <div data-testid="sessions-error" className="mt-3">
              <RetryError
                message={t(K.loadFailed)}
                onRetry={() => void refetch()}
                isRetrying={isFetching}
              />
            </div>
          ) : null}
          {!(isLoading || isError) && list.length === 0 ? (
            <SettingsEmpty data-testid="sessions-empty">{t(K.emptyTitle)}</SettingsEmpty>
          ) : null}
          {list.length > 0 ? (
            <SettingsRows data-testid="sessions-list">
              {list.map((session) => {
                const name = nameOf(session);
                const phone = isPhoneSession(session);
                return (
                  <SettingsRow
                    key={session.id}
                    data-testid="session-row"
                    tile={
                      <SettingsTile
                        index={session.current ? 2 : 4}
                        icon={phone ? Smartphone : Laptop}
                      />
                    }
                    title={<span dir="auto">{name}</span>}
                    sub={
                      session.current ? (
                        t(K.activeNow)
                      ) : (
                        <Trans
                          ns={SETTINGS_NS}
                          i18nKey={K.lastActive}
                          components={{
                            1: <FormattedDate value={session.lastActiveAt} relative />,
                          }}
                        />
                      )
                    }
                    tags={
                      session.current ? (
                        <SettingsTag tone={settingsTileTone(2)} icon={Check}>
                          {t(K.currentBadge)}
                        </SettingsTag>
                      ) : null
                    }
                    actions={
                      session.current ? null : (
                        <Button
                          variant="outline"
                          className={SIGN_OUT_ACTION_CLASS}
                          aria-label={t(K.signOutAria, { device: name })}
                          onClick={() => setToRevoke(session)}
                          disabled={isSteppingUp}
                          data-testid={`session-revoke-${session.id}`}
                        >
                          {t(K.signOut)}
                        </Button>
                      )
                    }
                  />
                );
              })}
            </SettingsRows>
          ) : null}
        </SettingsPageSection>
      </SettingsPageBody>

      <SettingsConfirm
        open={toRevoke !== null}
        onOpenChange={(open) => !open && setToRevoke(null)}
        icon={LogOut}
        tone={1}
        title={t(K.revokeTitle)}
        body={toRevoke ? t(K.revokeDescription, { device: nameOf(toRevoke) }) : undefined}
        primaryLabel={t(K.revokeConfirm)}
        danger
        onPrimary={signOutOne}
        secondaryLabel={t(K.cancel)}
        testId="session-revoke-confirm"
      />
      <SettingsConfirm
        open={othersOpen}
        onOpenChange={setOthersOpen}
        icon={LogOut}
        tone={1}
        title={t(K.othersTitle)}
        body={t(K.othersBody, { count: others })}
        primaryLabel={t(K.othersConfirm)}
        danger
        onPrimary={signOutOthers}
        secondaryLabel={t(K.cancel)}
        testId="sessions-others-confirm"
      />
      {stepUpDialog}
    </section>
  );
}
