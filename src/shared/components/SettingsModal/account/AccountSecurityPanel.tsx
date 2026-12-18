import { type ReactNode, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { copySensitiveText } from '@/lib/sensitive-clipboard.ts';
import {
  MFA_CODE_WRONG_REASON,
  MFA_ENROLL_EXPIRED_REASON,
  type MfaEnrollment,
} from '@/shared/api/mfa-api.ts';
import type { Passkey } from '@/shared/api/passkey-contracts.ts';
import { QrCode } from '@/shared/components/QrCode/index.ts';
import { RecoveryCodesPanel } from '@/shared/components/RecoveryCodesPanel/index.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { RetryError } from '@/shared/components/RetryError/index.ts';
import {
  findProviderMethod,
  startProviderLink,
  type TrustedDevice,
  trustedDeviceLabel,
} from '@/shared/components/SettingsModal/account/security/security-api.ts';
import {
  useRegenerateRecoveryCodes,
  useRemoveSignInMethod,
  useRevokeAllTrustedDevices,
  useRevokeTrustedDevice,
  useSignInMethods,
  useTrustedDevices,
} from '@/shared/components/SettingsModal/account/security/useSecurityQueries.ts';
import {
  SettingsConfirm,
  SettingsEmpty,
  SettingsField,
  SettingsNote,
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
import { SettingsSectionHeader } from '@/shared/components/SettingsModal/SettingsPanelShell.tsx';
import { SkeletonBar } from '@/shared/components/SkeletonRows/index.ts';
import { useStepUpGuard } from '@/shared/components/StepUpDialog/index.ts';
import { TotpCodeInput } from '@/shared/components/TotpCodeInput/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { mapApiError } from '@/shared/errors/errorHandler.ts';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useLocaleFormat } from '@/shared/hooks/useLocaleFormat/index.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import {
  useBeginMfaEnrollment,
  useConfirmMfaEnrollment,
  useDisableMfa,
  useMfaStatus,
} from '@/shared/hooks/useMfa/index.ts';
import {
  usePasskeys,
  useRegisterPasskey,
  useRemovePasskey,
} from '@/shared/hooks/usePasskeys/index.ts';
import {
  Check,
  Copy,
  Key,
  Laptop,
  Lock,
  Mail,
  Plus,
  User,
} from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

const S = SETTINGS_KEYS.security;
const P = SETTINGS_KEYS.security.page;
const GOOGLE = 'google';
/** The drop's passkey-name field (H:7583); magnozy-be takes up to 100 (webauthn.dto.ts:77). */
const PASSKEY_NAME_MAX = 40;
const ACTION_CLASS = 'min-h-10 rounded-md';
const DANGER_ACTION_CLASS =
  'border-destructive-border text-destructive hover:bg-destructive-tint min-h-10 rounded-md';

const reportError = (error: unknown) => notify.error(mapFrontendError(error));

/**
 * Settings › Security (L40; H:7572–7597): Sign-in methods (Email code, always on; Google
 * Link / Unlink), Passkeys (optional name → re-auth → WebAuthn; Remove → confirm →
 * re-auth), Two-factor (switch: on = re-auth → QR + secret + 6-digit code → recovery
 * codes, D9/D58; off = confirm → re-auth; Regenerate), Trusted devices (Revoke all
 * with a confirm; one Revoke without). Each section has its own error boundary.
 */
export function AccountSecurityPanel() {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <div data-testid="settings-section-security">
      <SettingsSectionHeader section="security" />
      <SettingsPageBody>
        <SectionErrorBoundary title={t(P.methodsTitle)} testId="sign-in-methods-error">
          <SignInMethodsSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary title={t(S.passkeys.title)} testId="passkeys-card-error">
          <PasskeysSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary title={t(S.mfa.title)} testId="mfa-card-error">
          <TwoFactorSection />
        </SectionErrorBoundary>
        <SectionErrorBoundary title={t(P.trustedTitle)} testId="trusted-devices-error">
          <TrustedDevicesSection />
        </SectionErrorBoundary>
      </SettingsPageBody>
    </div>
  );
}

/** A section body that is loading, failed, or ready — a security state is stated only once known. */
function QueryState({
  query,
  testId,
  children,
}: {
  query: {
    isPending: boolean;
    isError: boolean;
    isFetching: boolean;
    refetch: () => unknown;
  };
  testId: string;
  children: ReactNode;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  if (query.isPending) {
    return (
      <span data-testid={`${testId}-loading`} className="mt-3 flex flex-col gap-2">
        <SkeletonBar index={0} />
        <SkeletonBar index={1} />
      </span>
    );
  }
  if (query.isError) {
    return (
      <div data-testid={`${testId}-error`} className="mt-3">
        <RetryError
          message={t(S.loadFailed)}
          onRetry={() => {
            // A failed refetch lands in the query state, which the panel already shows.
            Promise.resolve(query.refetch()).catch(() => undefined);
          }}
          isRetrying={query.isFetching}
        />
      </div>
    );
  }
  return <>{children}</>;
}

function SignInMethodsSection() {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  const { data: meContext } = useMeContext();
  const fallbackEmail = useAuthStore((s) => s.user?.email);
  const email = meContext?.user.email ?? fallbackEmail ?? '';
  const methods = useSignInMethods();
  const remove = useRemoveSignInMethod();
  const { guard, isGuarding, stepUpDialog } = useStepUpGuard();
  const [unlinkOpen, setUnlinkOpen] = useState(false);
  const google = findProviderMethod(methods.data ?? [], GOOGLE);
  const provider = t(P.google);
  let googleSub = t(P.notLinked);
  if (google?.linkedAt) {
    googleSub = t(P.linkedOn, {
      date: formatDate(google.linkedAt, { dateStyle: 'medium' }),
    });
  } else if (google) {
    googleSub = t(P.linked);
  }

  const link = () =>
    void guard(
      async () => {
        window.location.assign(await startProviderLink(GOOGLE));
      },
      {
        onError: () => notify.error(t(P.linkFailed)),
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.linkGoogle),
      },
    );

  const unlink = async () => {
    if (!google) return;
    await guard(
      async () => {
        await remove.mutateAsync(google.id);
        setUnlinkOpen(false);
        notify.success(t(P.unlinked, { provider }));
      },
      {
        allowEmailCode: false,
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.unlinkGoogle),
      },
    );
  };

  return (
    <SettingsPageSection
      title={t(P.methodsTitle)}
      description={t(P.methodsDescription)}
      data-testid="sign-in-methods"
    >
      <SettingsRows>
        <SettingsRow
          tile={<SettingsTile index={0} icon={Mail} />}
          title={t(P.emailCode)}
          sub={t(P.emailCodeSub, { email })}
          tags={<SettingsTag>{t(P.alwaysOn)}</SettingsTag>}
        />
        <QueryState query={methods} testId="sign-in-google">
          <SettingsRow
            // The design's Google row: a person glyph on the sky tile, not the G logo.
            tile={<SettingsTile index={4} icon={User} />}
            title={provider}
            sub={googleSub}
            tags={
              google ? (
                <SettingsTag tone={settingsTileTone(2)} icon={Check}>
                  {t(P.linked)}
                </SettingsTag>
              ) : null
            }
            actions={
              <Button
                variant="outline"
                className={ACTION_CLASS}
                aria-label={t(google ? P.unlinkAria : P.linkAria, { provider })}
                onClick={google ? () => setUnlinkOpen(true) : link}
                disabled={isGuarding}
                data-testid={google ? 'google-unlink' : 'google-link'}
              >
                {t(google ? P.unlink : P.link)}
              </Button>
            }
          />
        </QueryState>
      </SettingsRows>
      <SettingsConfirm
        open={unlinkOpen}
        onOpenChange={setUnlinkOpen}
        icon={User}
        tone={4}
        title={t(P.unlinkTitle, { provider })}
        body={t(P.unlinkBody, { provider })}
        primaryLabel={t(P.unlink)}
        danger
        onPrimary={unlink}
        secondaryLabel={t(P.keepLinked)}
        testId="google-unlink-confirm"
      />
      {stepUpDialog}
    </SettingsPageSection>
  );
}

/** A passkey's title: its name, else what the server knows about it. */
function usePasskeyTitle() {
  const { t } = useTranslation(SETTINGS_NS);
  return (passkey: Passkey) =>
    passkey.name ?? t(passkey.synced ? S.passkeys.synced : S.passkeys.singleDevice);
}

function PasskeysSection() {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  const passkeys = usePasskeys();
  const register = useRegisterPasskey();
  const remove = useRemovePasskey();
  const { guard, isGuarding, isSteppingUp, stepUpDialog } = useStepUpGuard();
  const [name, setName] = useState('');
  const [removing, setRemoving] = useState<Passkey | null>(null);
  const titleOf = usePasskeyTitle();
  const list = passkeys.data ?? [];

  const add = () =>
    void guard(
      async () => {
        await register.mutateAsync(name.trim() || undefined);
        setName('');
      },
      { stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.addPasskey) },
    );

  const confirmRemove = async () => {
    if (!removing) return;
    const target = removing;
    await guard(
      async () => {
        await remove.mutateAsync(target.id);
        setRemoving(null);
      },
      {
        allowEmailCode: false,
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.removePasskey),
      },
    );
  };

  return (
    <SettingsPageSection
      title={t(S.passkeys.title)}
      description={t(S.passkeys.description)}
      data-testid="passkeys-section"
      // "Add a passkey" sits in the section's head, outlined, the name field under it (H:7583).
      action={
        <Button
          variant="outline"
          className="min-h-10 rounded-md"
          onClick={add}
          isLoading={register.isPending}
          disabled={isGuarding || isSteppingUp}
          data-testid="add-passkey"
        >
          {register.isPending ? null : <Plus data-icon="inline-start" />}
          {t(S.passkeys.add)}
        </Button>
      }
    >
      <div className="mt-3">
        <div className="min-w-0">
          <SettingsField
            label={t(P.passkeyNameLabel)}
            htmlFor="passkey-name"
            hint={t(P.passkeyNameHint)}
          >
            <Input
              id="passkey-name"
              value={name}
              maxLength={PASSKEY_NAME_MAX}
              placeholder={t(P.passkeyNamePlaceholder)}
              onChange={(event) => setName(event.target.value)}
              data-testid="passkey-name"
            />
          </SettingsField>
        </div>
      </div>
      <QueryState query={passkeys} testId="passkeys">
        {list.length === 0 ? (
          <SettingsEmpty data-testid="passkeys-empty">
            {t(S.passkeys.empty)}
          </SettingsEmpty>
        ) : (
          <SettingsRows>
            {list.map((passkey) => {
              const title = titleOf(passkey);
              return (
                <SettingsRow
                  key={passkey.id}
                  data-testid="passkey-row"
                  tile={<SettingsTile index={3} icon={Key} />}
                  title={<span data-testid="passkey-label">{title}</span>}
                  sub={t(S.passkeys.added, {
                    date: formatDate(passkey.createdAt, { dateStyle: 'medium' }),
                  })}
                  actions={
                    <Button
                      variant="outline"
                      className={DANGER_ACTION_CLASS}
                      aria-label={t(S.passkeys.removeAria, { name: title })}
                      onClick={() => setRemoving(passkey)}
                      disabled={isSteppingUp}
                      data-testid="passkey-remove"
                      data-passkey-id={passkey.id}
                    >
                      {t(P.passkeyRemove)}
                    </Button>
                  }
                />
              );
            })}
          </SettingsRows>
        )}
      </QueryState>
      <SettingsConfirm
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        icon={Key}
        tone={1}
        title={t(P.passkeyRemoveTitle)}
        body={removing ? t(P.passkeyRemoveBody, { name: titleOf(removing) }) : undefined}
        primaryLabel={t(P.passkeyRemoveConfirm)}
        danger
        onPrimary={confirmRemove}
        secondaryLabel={t(P.cancel)}
        testId="passkey-remove-confirm"
      />
      {stepUpDialog}
    </SettingsPageSection>
  );
}

type TwoFactorDialog = 'off' | 'regenerate' | null;
interface ShownCodes {
  codes: string[];
  fresh: boolean;
}

function TwoFactorSection() {
  const { t } = useTranslation(SETTINGS_NS);
  const status = useMfaStatus();
  const on = status.data ?? false;
  const begin = useBeginMfaEnrollment();
  const disable = useDisableMfa();
  const regenerate = useRegenerateRecoveryCodes();
  const { guard, isGuarding, stepUpDialog } = useStepUpGuard();
  const [enrollment, setEnrollment] = useState<MfaEnrollment | null>(null);
  const [dialog, setDialog] = useState<TwoFactorDialog>(null);
  const [shown, setShown] = useState<ShownCodes | null>(null);

  // D9: re-authenticate first (the bootstrap email code is allowed — it is how a
  // passwordless account enrolls its first second factor), then QR + code. Also the
  // way back to the start when the staged set-up is spent (#5): a new secret and QR.
  // Resolves `began` only once a new set-up is in the dialog, `failed` when it could not
  // start (offline, a 5xx) and `pending` while it waits on a step-up — so a restart never
  // says "scan the new QR" over the spent one, nor "could not start" while the step-up is
  // still open. A restart says its failure under the code box, so only Turn on toasts it.
  const beginSetUp = async ({ toastFailure = true } = {}): Promise<SetUpOutcome> => {
    let outcome: SetUpOutcome = 'pending';
    await guard(
      async () => {
        setEnrollment(await begin.mutateAsync());
        outcome = 'began';
      },
      {
        onError: () => {
          outcome = 'failed';
          if (toastFailure) notify.error(t(S.mfa.errors.setupFailed));
        },
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.turnOnTwoFactor),
      },
    );
    return outcome;
  };

  // No `onError`: `useDisableMfa` toasts a refusal itself, and a second toast here said
  // it twice. A method already gone is no refusal — the hook says two-factor was
  // already off and refreshes the status (#5).
  const turnOff = () =>
    guard(
      async () => {
        await disable.mutateAsync();
        setDialog(null);
      },
      {
        allowEmailCode: false,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.turnOffTwoFactor),
      },
    );

  const regenerateCodes = () =>
    guard(
      async () => {
        const codes = await regenerate.mutateAsync();
        setDialog(null);
        setShown({ codes, fresh: false });
      },
      {
        allowEmailCode: false,
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.regenerateCodes),
      },
    );

  return (
    <SettingsPageSection
      title={t(S.mfa.title)}
      description={t(P.twofaDescription)}
      data-testid="two-factor-section"
    >
      <QueryState query={status} testId="mfa">
        <SettingsRows>
          <SettingsRow
            tile={<SettingsTile index={3} icon={Lock} />}
            title={<span data-testid="mfa-status">{t(on ? P.twofaOn : P.twofaOff)}</span>}
            sub={t(on ? P.twofaOnSub : P.twofaOffSub)}
            actions={
              <>
                {/* The toggle first, then Regenerate (prototype 2FA-on row order). */}
                <SettingsSwitch
                  checked={on}
                  aria-label={t(S.mfa.title)}
                  disabled={isGuarding || begin.isPending}
                  onCheckedChange={(next) =>
                    next ? void beginSetUp() : setDialog('off')
                  }
                  data-testid="mfa-switch"
                />
                {on ? (
                  <Button
                    variant="outline"
                    className={ACTION_CLASS}
                    onClick={() => setDialog('regenerate')}
                    disabled={isGuarding}
                    data-testid="mfa-regenerate"
                  >
                    {t(P.regenerate)}
                  </Button>
                ) : null}
              </>
            }
          />
        </SettingsRows>
      </QueryState>
      <SettingsNote>{t(P.twofaNote)}</SettingsNote>

      <MfaScanDialog
        enrollment={enrollment}
        onClose={() => setEnrollment(null)}
        onRestart={() => beginSetUp({ toastFailure: false })}
        onEnabled={(codes) => {
          setEnrollment(null);
          setShown({ codes, fresh: true });
        }}
      />
      <RecoveryCodesDialog shown={shown} onDone={() => setShown(null)} />
      <SettingsConfirm
        open={dialog === 'off'}
        onOpenChange={(open) => !open && setDialog(null)}
        icon={Lock}
        tone={1}
        title={t(P.offTitle)}
        body={t(P.offBody)}
        primaryLabel={t(P.offConfirm)}
        danger
        onPrimary={turnOff}
        secondaryLabel={t(P.cancel)}
        testId="mfa-disable-confirm"
      />
      <SettingsConfirm
        open={dialog === 'regenerate'}
        onOpenChange={(open) => !open && setDialog(null)}
        icon={Lock}
        tone={3}
        title={t(P.regenerateTitle)}
        body={t(P.regenerateBody)}
        primaryLabel={t(P.regenerateConfirm)}
        onPrimary={regenerateCodes}
        secondaryLabel={t(P.cancel)}
        testId="mfa-regenerate-confirm"
      />
      {stepUpDialog}
    </SettingsPageSection>
  );
}

/**
 * The line said under the code box as the set-up starts again, for the enrol confirm's
 * refusals that spend the staged secret (#5); `undefined` for any other reason. A switch,
 * not an object lookup: the reason is the server's, and `constructor` or `__proto__`
 * would find a plain object's inherited members.
 */
function restartLineOf(reason: string | undefined): string | undefined {
  switch (reason) {
    case MFA_CODE_WRONG_REASON:
      return S.mfa.errors.invalidCode;
    case MFA_ENROLL_EXPIRED_REASON:
      return S.mfa.errors.setupExpired;
    default:
      return undefined;
  }
}

/**
 * How a set-up start ended: a new set-up is here, it could not start, or it waits on a
 * step-up the person has not finished yet.
 */
type SetUpOutcome = 'began' | 'failed' | 'pending';

/** A restart (#5) waiting on its new set-up: the enrollment the code spent, and its line. */
interface PendingRestart {
  spent: MfaEnrollment | null;
  line: string;
}

/** Step two of D9: the QR, the copyable key and the 6-digit code with the existing parts. */
function MfaScanDialog({
  enrollment,
  onClose,
  onRestart,
  onEnabled,
}: {
  enrollment: MfaEnrollment | null;
  onClose: () => void;
  /**
   * Start the set-up again — a new secret and QR in this dialog. Resolves `began` once
   * they are here, `failed` when the restart could not start and `pending` while it waits
   * on a step-up.
   */
  onRestart: () => Promise<SetUpOutcome>;
  onEnabled: (codes: string[]) => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const confirm = useConfirmMfaEnrollment();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [restart, setRestart] = useState<PendingRestart | null>(null);
  // The restart's line shows only under a NEW set-up — at once, or after a step-up the
  // restart needed — never over the spent secret's QR.
  const restarted =
    restart !== null && enrollment !== null && enrollment !== restart.spent;
  const shownError = restarted ? t(restart.line) : error;

  const close = () => {
    setCode('');
    setError(null);
    setRestart(null);
    onClose();
  };

  /**
   * A refused code (#5) is magnozy-be's `400` with its reason — never `401`, so the person
   * stays signed in. Each staged secret takes ONE try: a wrong code (`mfa_code_wrong`)
   * spends it, and `mfa_enroll_expired` says it is spent or past its 10 minutes. Typing
   * again cannot work after either, so both take the dialog back to its start — the box
   * cleared, a new secret and QR, their own line under it. If no new set-up arrives
   * (offline, a 5xx, a cancelled step-up), "Could not start setup" says so instead.
   * Anything else is said as itself through the shared mapping, never as a wrong code.
   */
  const submit = async (value = code) => {
    if (value.length < 6) return;
    setError(null);
    setRestart(null);
    try {
      const result = await confirm.mutateAsync(value);
      setCode('');
      onEnabled(result.recoveryCodes);
    } catch (failure) {
      const restartLine = restartLineOf(apiErrorReasonOf(failure));
      if (restartLine === undefined) {
        setError(mapApiError(failure));
        return;
      }
      setCode('');
      setRestart({ spent: enrollment, line: restartLine });
      if ((await onRestart()) === 'failed') setError(t(S.mfa.errors.setupFailed));
    }
  };

  const copySecret = async () => {
    if (!enrollment?.secret) return;
    const ok = await copySensitiveText(enrollment.secret);
    if (ok) notify.info(t(S.recoveryCodes.clipboardNotice));
    else notify.error(t(S.mfa.errors.setupFailed));
  };

  return (
    <SettingsConfirm
      open={enrollment !== null}
      onOpenChange={(open) => !open && close()}
      icon={Lock}
      tone={3}
      title={t(P.scanTitle)}
      body={t(P.scanBody)}
      primaryLabel={t(P.turnOn)}
      primaryEnabled={code.length === 6}
      onPrimary={() => submit()}
      secondaryLabel={t(P.cancel)}
      testId="mfa-setup-dialog"
    >
      <div className="flex flex-col gap-4">
        {enrollment?.otpauthUri ? (
          <div className="flex flex-col items-center gap-2">
            <div
              data-slot="card"
              className="bg-card flex size-44 items-center justify-center rounded-xl border p-3"
              data-testid="mfa-qr"
            >
              <QrCode data={enrollment.otpauthUri} />
            </div>
            <p className="text-muted-foreground text-center text-xs">
              {t(S.mfa.scanHint)}
            </p>
          </div>
        ) : null}
        <SettingsField label={t(S.mfa.secretLabel)} htmlFor="mfa-secret">
          <div className="flex gap-2">
            <div
              id="mfa-secret"
              dir="ltr"
              className="bg-muted flex min-h-10 flex-1 items-center rounded-md border px-3 font-mono text-[0.8125rem] break-all"
              data-testid="mfa-secret"
            >
              {enrollment?.secret}
            </div>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-10 rounded-md"
              aria-label={t(S.mfa.copySecret)}
              onClick={() => void copySecret()}
              data-testid="mfa-copy-secret"
            >
              <Copy />
            </Button>
          </div>
        </SettingsField>
        <SettingsField
          label={t(S.mfa.codeLabel)}
          htmlFor="mfa-code"
          error={shownError ?? undefined}
        >
          <TotpCodeInput
            id="mfa-code"
            value={code}
            onChange={setCode}
            onComplete={(value) => void submit(value)}
            invalid={shownError !== null}
            testId="mfa-code"
            aria-label={t(S.mfa.codeAria)}
          />
        </SettingsField>
      </div>
    </SettingsConfirm>
  );
}

/** Step three of D9 / D58: the codes, Copy + Download, "I've saved them" — no cancel. */
function RecoveryCodesDialog({
  shown,
  onDone,
}: {
  shown: ShownCodes | null;
  onDone: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  return (
    <ResponsiveDialog open={shown !== null} onOpenChange={() => undefined}>
      <ResponsiveDialogContent
        role="alertdialog"
        data-testid="mfa-recovery-dialog"
        className="sm:max-w-112.5 sm:p-7 [&>[data-slot=dialog-close]]:hidden"
        onEscapeKeyDown={(event) => event.preventDefault()}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <ResponsiveDialogTitle className="font-heading text-xl leading-[1.15] font-extrabold tracking-[-0.03em]">
          {t(shown?.fresh ? P.codesTitle : P.newCodesTitle)}
        </ResponsiveDialogTitle>
        <ResponsiveDialogDescription className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-[1.55]">
          {t(shown?.fresh ? P.codesBody : P.newCodesBody)}
        </ResponsiveDialogDescription>
        <ResponsiveDialogBody className="mt-3.5">
          {shown ? (
            <RecoveryCodesPanel
              codes={shown.codes}
              onDone={onDone}
              doneLabel={t(P.savedThem)}
            />
          ) : null}
        </ResponsiveDialogBody>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}

function TrustedDevicesSection() {
  const { t } = useTranslation(SETTINGS_NS);
  const { formatDate } = useLocaleFormat();
  const devices = useTrustedDevices(true);
  const revoke = useRevokeTrustedDevice();
  const revokeAll = useRevokeAllTrustedDevices();
  const { guard, isGuarding, stepUpDialog } = useStepUpGuard();
  const [allOpen, setAllOpen] = useState(false);
  const list = devices.data ?? [];

  const nameOf = (device: TrustedDevice) =>
    trustedDeviceLabel(device) ?? t(device.isCurrent ? P.thisDevice : P.unknownDevice);

  const revokeOne = (device: TrustedDevice) =>
    void guard(
      async () => {
        await revoke.mutateAsync(device.id);
        notify.success(t(P.revoked, { name: nameOf(device) }));
      },
      {
        allowEmailCode: false,
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.revokeDevice),
      },
    );

  const revokeEvery = () =>
    guard(
      async () => {
        await revokeAll.mutateAsync();
        setAllOpen(false);
        notify.success(t(P.revokeAllDone));
      },
      {
        allowEmailCode: false,
        onError: reportError,
        stepUpAction: t(SETTINGS_KEYS.security.stepUp.actions.revokeDevices),
      },
    );

  return (
    <SettingsPageSection
      title={t(P.trustedTitle)}
      description={t(P.trustedDescription)}
      data-testid="trusted-devices"
      action={
        list.length > 0 ? (
          <Button
            variant="outline"
            className={DANGER_ACTION_CLASS}
            onClick={() => setAllOpen(true)}
            disabled={isGuarding}
            data-testid="trusted-revoke-all"
          >
            {t(P.revokeAll)}
          </Button>
        ) : undefined
      }
    >
      <QueryState query={devices} testId="trusted-devices">
        {list.length === 0 ? (
          <SettingsEmpty data-testid="trusted-devices-empty">
            {t(P.trustedEmpty)}
          </SettingsEmpty>
        ) : (
          <SettingsRows>
            {list.map((device) => {
              const name = nameOf(device);
              return (
                <SettingsRow
                  key={device.id}
                  data-testid="trusted-device-row"
                  tile={<SettingsTile index={2} icon={Laptop} />}
                  title={<span dir="auto">{name}</span>}
                  sub={t(P.trustedUntil, {
                    date: formatDate(device.expiresAt, { dateStyle: 'medium' }),
                  })}
                  tags={
                    device.isCurrent ? <SettingsTag>{t(P.thisDevice)}</SettingsTag> : null
                  }
                  actions={
                    <Button
                      variant="outline"
                      className={ACTION_CLASS}
                      aria-label={t(P.revokeAria, { name })}
                      onClick={() => revokeOne(device)}
                      disabled={isGuarding}
                      data-testid="trusted-device-revoke"
                    >
                      {t(P.revoke)}
                    </Button>
                  }
                />
              );
            })}
          </SettingsRows>
        )}
      </QueryState>
      <SettingsConfirm
        open={allOpen}
        onOpenChange={setAllOpen}
        icon={Laptop}
        tone={1}
        title={t(P.revokeAllTitle)}
        body={t(P.revokeAllBody)}
        primaryLabel={t(P.revokeAll)}
        danger
        onPrimary={revokeEvery}
        secondaryLabel={t(P.cancel)}
        testId="trusted-revoke-all-confirm"
      />
      {stepUpDialog}
    </SettingsPageSection>
  );
}
