import { useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { copyText } from '@/lib/sensitive-clipboard.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import { forceLogout } from '@/shared/auth/service.ts';
import { getAccessToken } from '@/shared/auth/token.ts';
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
import { useWorkspaceName } from '@/shared/components/SettingsModal/settings-heading.ts';
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { useStepUpGuard } from '@/shared/components/StepUpDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { useSignInWorkspace } from '@/shared/hooks/useSignInWorkspace/index.ts';
import { AlertCircle, Check, Crown, Hash, Mail } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { roleLook } from './account-roles.ts';
import { AccountPrivacyCard } from './AccountPrivacyCard/index.ts';
import { ChangeEmailDialog } from './ChangeEmailDialog/index.ts';

const A = SETTINGS_KEYS.panels.account;

/**
 * Settings › Account (L39; H:7623–7637): Account information (ID + Copy, Email +
 * Verified + Change email, Role "In {Workspace}"), Workspace at sign-in as a chip
 * group (prototype over the md's select), the existing Privacy card (D60), and the
 * Danger zone — the owner of a team workspace is sent to transfer or delete it
 * first; anyone else confirms, re-authenticates (step-up) and is signed out.
 */
export function AccountPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  const { data: meContext } = useMeContext();
  const workspace = useWorkspaceName();
  const navigate = useNavigate();
  const [changeEmailOpen, setChangeEmailOpen] = useState(false);
  const [dialog, setDialog] = useState<'block' | 'confirm' | null>(null);
  const { guard, stepUpDialog } = useStepUpGuard();

  const look = roleLook(meContext?.myRoles[0]?.name);
  const ownsTeam = meContext?.activeOrganization?.type === 'TEAM' && look.key === 'owner';

  const toGeneral = () => {
    setDialog(null);
    void navigate({
      to: '.',
      hash: settingsHash('organization', 'general'),
      search: (prev) => prev,
      replace: true,
    });
  };

  const deleteAccount = () =>
    guard(
      async () => {
        const token = getAccessToken();
        if (!token) throw new Error('Not authenticated');
        await authApi.deleteAccount(token);
        setDialog(null);
        notify.success(t(A.deleted));
        forceLogout({ reason: 'logout' });
      },
      {
        allowEmailCode: false,
        onError: (error) => notify.error(mapFrontendError(error)),
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.deleteAccount),
      },
    );

  return (
    <div data-testid="settings-section-account">
      <SettingsSectionHeader section="account" />
      <SettingsPageBody>
        <AccountInfoSection onChangeEmail={() => setChangeEmailOpen(true)} />

        <SignInWorkspaceChips />

        <AccountPrivacyCard />

        <SettingsPageSection
          danger
          title={t(A.dangerZone)}
          description={t(A.dangerZoneDescription)}
          data-testid="danger-zone"
        >
          <SettingsRows>
            <SettingsRow
              tile={<SettingsTile index={1} icon={AlertCircle} />}
              title={t(A.deleteHeading)}
              sub={ownsTeam ? t(A.deleteOwnerSub, { workspace }) : t(A.deleteBody)}
              actions={
                <Button
                  variant="outline"
                  className="border-destructive-border text-destructive hover:bg-destructive-tint min-h-10 rounded-md max-md:w-full"
                  onClick={() => setDialog(ownsTeam ? 'block' : 'confirm')}
                  data-testid="account-delete"
                >
                  {t(A.deleteAction)}
                </Button>
              }
            />
          </SettingsRows>
        </SettingsPageSection>
      </SettingsPageBody>

      <SettingsConfirm
        open={dialog === 'block'}
        onOpenChange={(open) => !open && setDialog(null)}
        icon={Crown}
        tone={3}
        title={t(A.blockTitle)}
        body={t(A.blockBody, { workspace })}
        primaryLabel={t(A.blockTransfer)}
        onPrimary={toGeneral}
        altLabel={t(A.blockDelete)}
        onAlt={toGeneral}
        secondaryLabel={t(A.deleteCancel)}
        testId="account-delete-block"
      />
      <SettingsConfirm
        open={dialog === 'confirm'}
        onOpenChange={(open) => !open && setDialog(null)}
        icon={AlertCircle}
        tone={1}
        title={t(A.deleteTitle)}
        body={t(A.deleteDescription)}
        primaryLabel={t(A.deleteConfirm)}
        danger
        onPrimary={deleteAccount}
        secondaryLabel={t(A.deleteCancel)}
        testId="account-delete-confirm"
      />
      <ChangeEmailDialog open={changeEmailOpen} onOpenChange={setChangeEmailOpen} />
      {stepUpDialog}
    </div>
  );
}

/** Account information (H:7629–7632): ID + Copy, Email + Verified, Role in the workspace. */
function AccountInfoSection({ onChangeEmail }: { onChangeEmail: () => void }) {
  const { t } = useTranslation(SETTINGS_NS);
  const user = useAuthStore((s) => s.user);
  const { data: meContext } = useMeContext();
  const workspace = useWorkspaceName();
  const userId = user?.id ?? '—';
  const email = meContext?.user.email ?? user?.email ?? '—';
  const verified = meContext?.user.isEmailVerified ?? true;
  const mainRole = meContext?.myRoles[0];
  const look = roleLook(mainRole?.name);

  const copyId = async () => {
    // The drop toasts "Account ID copied" either way (md:settings-account.md:274).
    await copyText(userId);
    notify.success(t(A.copied));
  };

  return (
    <SettingsPageSection title={t(A.infoTitle)}>
      <SettingsRows>
        <SettingsRow
          tile={<SettingsTile index={0} icon={Hash} />}
          title={t(A.accountIdLabel)}
          sub={
            <span dir="ltr" className="font-mono">
              {userId}
            </span>
          }
          actions={
            <Button
              variant="outline"
              className="min-h-10 rounded-md"
              aria-label={t(A.copyIdAria)}
              onClick={() => void copyId()}
              data-testid="account-copy-id"
            >
              {t(A.copy)}
            </Button>
          }
        />
        <SettingsRow
          tile={<SettingsTile index={4} icon={Mail} />}
          title={t(A.emailLabel)}
          sub={<span dir="ltr">{email}</span>}
          tags={
            verified ? (
              <SettingsTag tone={settingsTileTone(2)} icon={Check}>
                {t(A.verified)}
              </SettingsTag>
            ) : null
          }
          actions={
            <Button
              variant="outline"
              className="min-h-10 rounded-md"
              onClick={onChangeEmail}
              data-testid="account-change-email"
            >
              {t(A.changeEmailAction)}
            </Button>
          }
        />
        <SettingsRow
          tile={<SettingsTile index={3} icon={Crown} />}
          title={t(A.roleLabel)}
          sub={t(A.roleIn, { workspace })}
          tags={
            mainRole ? (
              <SettingsTag tone={settingsTileTone(look.tone)} icon={look.icon}>
                {mainRole.name}
              </SettingsTag>
            ) : null
          }
        />
      </SettingsRows>
    </SettingsPageSection>
  );
}

/**
 * Workspace at sign-in as the drop's chip group (H:7633 `hasChips`): "Open this
 * workspace first", one chip per team workspace plus "The one I used last" — saves
 * at once with a toast; a failed save moves the chip back (`useSignInWorkspace`).
 */
function SignInWorkspaceChips() {
  const { t } = useTranslation(SETTINGS_NS);
  const { organizations, pinnedId, choose } = useSignInWorkspace();
  // Shown with one workspace too (D60/D82: the card stays in Account, as the prototype
  // always shows it); hidden only while the person has no team workspace.
  if (organizations.length === 0) return null;
  const options = [
    { id: null, label: t(A.signInAutomatic) },
    ...organizations.map((org) => ({ id: org.id as string | null, label: org.name })),
  ];
  return (
    <SettingsPageSection
      title={t(A.signInWorkspaceTitle)}
      description={t(A.signInWorkspaceDescription)}
      data-testid="sign-in-workspace-card"
    >
      <fieldset
        aria-label={t(A.signInChipsLabel)}
        className="m-0 min-w-auto border-0 p-0"
      >
        <p className="text-muted-foreground mb-2 text-[0.8125rem] font-semibold">
          {t(A.signInChipsLabel)}
        </p>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const on = option.id === pinnedId;
            return (
              <button
                key={option.id ?? 'automatic'}
                type="button"
                aria-pressed={on}
                onClick={() => !on && choose(option.id)}
                data-slot="pill"
                data-testid={`sign-in-workspace-option-${option.id ?? 'automatic'}`}
                className={
                  on
                    ? 'border-primary bg-primary text-primary-foreground inline-flex min-h-8 items-center rounded-full border-[1.5px] px-3 text-[0.8125rem] font-semibold max-md:min-h-11'
                    : 'border-border text-foreground hover:bg-muted inline-flex min-h-8 items-center rounded-full border-[1.5px] px-3 text-[0.8125rem] font-semibold max-md:min-h-11'
                }
              >
                <span dir="auto">{option.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
    </SettingsPageSection>
  );
}
