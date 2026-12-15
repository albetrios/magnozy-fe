import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import {
  listAuthMethods,
  stepUpWithEmailCode,
  stepUpWithPassword,
  stepUpWithTotp,
} from '@/shared/api/step-up-api.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import {
  SettingsField,
  settingsTileTone,
} from '@/shared/components/SettingsModal/parts/index.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { SkeletonBar } from '@/shared/components/SkeletonRows/index.ts';
import { TotpCodeInput } from '@/shared/components/TotpCodeInput/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { getRateLimitRetryAfterSeconds } from '@/shared/errors/rate-limit.ts';
import { FormError } from '@/shared/forms/FormError/index.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';
import { useMfaStatus } from '@/shared/hooks/useMfa/index.ts';
import { ShieldCheck } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

type StepUpFactor = 'password' | 'totp' | 'email';

export interface StepUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called after the step-up window opens — re-run the gated action here. */
  onVerified: () => void;
  /**
   * Whether the bootstrap email-code factor may be offered. Destructive
   * mutations (revoke/delete) need a STRONG window magnozy-be only grants for
   * password/TOTP — pass `false` there so the dialog never offers a factor the
   * backend would reject.
   */
  allowEmailCode?: boolean;
  /**
   * What the person is about to do, finishing "…before you {action}" ("create an API
   * key", md:settings-account.md:74). Defaults to "continue".
   */
  action?: string;
}

/**
 * Which factor to ask for: MFA accounts must verify TOTP (magnozy-be rejects
 * their password/email step-up); password accounts re-enter their password;
 * passwordless-no-MFA accounts use the bootstrap email code where allowed.
 */
function resolveFactor(
  mfaEnabled: boolean,
  hasPassword: boolean,
  allowEmailCode: boolean,
): StepUpFactor {
  if (mfaEnabled) return 'totp';
  if (hasPassword) return 'password';
  return allowEmailCode ? 'email' : 'password';
}

/** The input block for the active factor (password / TOTP / email code). */
function StepUpFactorFields({
  factor,
  password,
  onPasswordChange,
  code,
  onCodeChange,
  showPasswordHint,
  codeSent,
  isSending,
  onResend,
}: {
  factor: StepUpFactor;
  password: string;
  onPasswordChange: (value: string) => void;
  code: string;
  onCodeChange: (value: string) => void;
  showPasswordHint: boolean;
  /** A send succeeded (the resend link's `data-code-sent`). */
  codeSent: boolean;
  /** A send is in flight — the link must not fire a second email. */
  isSending: boolean;
  onResend: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const keys = SETTINGS_KEYS.security.stepUp;

  if (factor === 'password') {
    return (
      <SettingsField
        label={t(keys.passwordLabel)}
        htmlFor="step-up-password"
        hint={showPasswordHint ? t(keys.passwordRequired) : undefined}
      >
        <Input
          id="step-up-password"
          type="password"
          autoCapitalize="none"
          autoComplete="current-password"
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          data-testid="step-up-password"
        />
      </SettingsField>
    );
  }

  if (factor === 'totp') {
    return (
      <SettingsField label={t(keys.totpLabel)} htmlFor="step-up-code">
        <TotpCodeInput
          id="step-up-code"
          value={code}
          onChange={onCodeChange}
          testId="step-up-code"
        />
      </SettingsField>
    );
  }

  // The body already says where the code goes ("…we email to {email}…"): no second
  // "we emailed" line and no bare "Code sent" label under the boxes — just the resend link.
  return (
    <SettingsField label={t(keys.emailCodeLabel)} htmlFor="step-up-code">
      <TotpCodeInput
        id="step-up-code"
        value={code}
        onChange={onCodeChange}
        className="justify-start"
        testId="step-up-code"
      />
      <Button
        type="button"
        variant="link"
        size="sm"
        className="h-auto self-start p-0"
        isLoading={isSending}
        onClick={onResend}
        data-code-sent={codeSent || undefined}
        data-testid="step-up-resend"
      >
        {t(keys.resend)}
      </Button>
    </SettingsField>
  );
}

/**
 * Re-authentication card for magnozy-be's "recent step-up" gate on sensitive
 * credential mutations (MFA enrollment, passkey registration, revokes): the design's
 * "Confirm it's you" confirm card (shield sticker, "…before you {action}",
 * md:settings-account.md:74), with the code entered in the same card (D54). Picks
 * the right factor for the account, verifies it, then hands control back via
 * `onVerified` so the caller retries the original action. It holds every exit while
 * the factor is being verified. There is no "Use a passkey" choice: magnozy-be has no
 * passkey step-up (only password, TOTP and the emailed code).
 */
export function StepUpDialog({
  open,
  onOpenChange,
  onVerified,
  allowEmailCode = true,
  action,
}: StepUpDialogProps) {
  const { t } = useTranslation(SETTINGS_NS);
  const keys = SETTINGS_KEYS.security.stepUp;
  const email = useAuthStore((s) => s.user?.email) ?? '';
  // The WHOLE query: `?? false` reads as "this account has no second factor",
  // which sends an MFA user down the email-code branch — an unnecessary
  // verification email — before the real answer arrives and the field swaps to
  // the TOTP input under their cursor (SET-9).
  const mfaStatus = useMfaStatus();
  const mfaEnabled = mfaStatus.data ?? false;
  const methods = useAppQuery({
    queryKey: ['auth', 'auth-methods'],
    queryFn: listAuthMethods,
    enabled: open,
    staleTime: 60_000,
  });

  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const sentForOpen = useRef(false);
  /**
   * Synchronous twins of `submitting` / `isSending`. Both buttons are disabled
   * from state, which only lands a render later — a double-press (or Enter held
   * for a beat) fires the handler twice before that. One is a second step-up
   * attempt against a rate-limited endpoint; the other is a second email
   * (SET-9). See agent-os/rules/fe-resilient-interactions.mdc section 1.
   */
  const submittingRef = useRef(false);
  const sendingRef = useRef(false);
  /** The form the footer's Verify submits — Enter in the field verifies too. */
  const formId = `step-up-form-${useId().replace(/:/g, '')}`;

  const hasPassword = (methods.data ?? []).some((m) => m.methodType === 'PASSWORD');
  /** Both reads answered — until then the factor is a guess, not a decision. */
  const factorResolved = !(mfaStatus.isPending || methods.isPending);
  const factor = resolveFactor(mfaEnabled, hasPassword, allowEmailCode);
  const passwordlessDeadEnd = factor === 'password' && !hasPassword && factorResolved;

  /** Seconds until magnozy-be takes a new code after a "too soon" refusal; `null` when not waiting. */
  const [waitSeconds, setWaitSeconds] = useState<number | null>(null);

  const sendEmailCode = useCallback(() => {
    if (!email || sendingRef.current) return;
    sendingRef.current = true;
    setIsSending(true);
    setWaitSeconds(null);
    authApi
      .emailVerificationCodeSend(email)
      .then(() => {
        setError(null);
        setCodeSent(true);
      })
      .catch((cause: unknown) => {
        // 429 code_resend_too_soon: a code went to this address under 60s ago (every fresh
        // email-code session). Say so; the effect below sends once the wait is over.
        const wait = getRateLimitRetryAfterSeconds(cause);
        if (wait === undefined) {
          // A send that fails is not a code that did not match: say what happened.
          setError(t(keys.sendFailed));
          return;
        }
        setError(t(keys.sendWait, { count: wait }));
        setWaitSeconds(wait);
      })
      .finally(() => {
        sendingRef.current = false;
        setIsSending(false);
      });
  }, [email, keys.sendFailed, keys.sendWait, t]);

  // The automatic re-send after a "too soon" refusal; closing the card cancels it.
  useEffect(() => {
    if (!open || waitSeconds === null) return;
    const timer = setTimeout(sendEmailCode, waitSeconds * 1000);
    return () => clearTimeout(timer);
  }, [open, waitSeconds, sendEmailCode]);

  // Auto-send the email code once per open of the email factor. State setters
  // only run inside the request's async continuation, never synchronously.
  useEffect(() => {
    if (!open) {
      sentForOpen.current = false;
      return;
    }
    // Gated on BOTH reads: sending on a half-known account is the email the
    // user should never have received.
    if (factor === 'email' && !sentForOpen.current && factorResolved) {
      sentForOpen.current = true;
      sendEmailCode();
    }
  }, [open, factor, factorResolved, sendEmailCode]);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setWaitSeconds(null);
      setPassword('');
      setCode('');
      setError(null);
      setCodeSent(false);
    }
    onOpenChange(next);
  }

  async function submit() {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setError(null);
    setSubmitting(true);
    try {
      if (factor === 'password') await stepUpWithPassword(password);
      else if (factor === 'totp') await stepUpWithTotp(code);
      else await stepUpWithEmailCode(code);
      handleOpenChange(false);
      notify.success(t(keys.checked));
      onVerified();
    } catch {
      setError(t(keys.invalid));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const submitDisabled =
    submitting ||
    !factorResolved ||
    (factor === 'password' ? password.length === 0 : code.length < 6);

  const doing = action ?? t(keys.actionDefault);
  let body = t(keys.bodyEmail, { email, action: doing });
  if (factor === 'totp') body = t(keys.bodyTotp, { action: doing });
  else if (factor === 'password') body = t(keys.bodyPassword, { action: doing });

  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && submitting) return;
        handleOpenChange(next);
      }}
    >
      <ResponsiveDialogContent
        role="alertdialog"
        data-testid="step-up-dialog"
        className="sm:max-w-112.5 sm:gap-0 sm:rounded-3xl sm:p-7"
      >
        <span
          aria-hidden="true"
          className={cn(
            'mx-5 inline-flex size-14.5 -rotate-6 items-center justify-center rounded-lg sm:mx-0',
            settingsTileTone(3),
          )}
        >
          <ShieldCheck className="size-6.5" />
        </span>
        <ResponsiveDialogTitle className="font-heading mt-4 text-xl leading-[1.15] font-extrabold tracking-[-0.03em]">
          {t(keys.title)}
        </ResponsiveDialogTitle>
        <ResponsiveDialogDescription className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-[1.55]">
          {factorResolved ? body : t(keys.description)}
        </ResponsiveDialogDescription>
        <ResponsiveDialogBody className="mt-3.5">
          <form
            id={formId}
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              if (!submitDisabled) void submit();
            }}
          >
            {factorResolved ? (
              <StepUpFactorFields
                factor={factor}
                password={password}
                onPasswordChange={setPassword}
                code={code}
                onCodeChange={setCode}
                showPasswordHint={passwordlessDeadEnd}
                codeSent={codeSent}
                isSending={isSending}
                onResend={sendEmailCode}
              />
            ) : (
              // The factor's field while the account's factors are read: its
              // label and its input as the design's flat bars (`_patterns.md:282`).
              <div className="flex flex-col gap-1.5" data-testid="step-up-loading">
                <SkeletonBar className="w-40" />
                <SkeletonBar shape="field" />
              </div>
            )}
            {/*
              The house error surface (icon + tinted card, `role="alert"`), the
              same one the sign-in form uses — a bare red sentence read as a hint
              under the field rather than as the thing that went wrong (SET-25).
            */}
            <FormError message={error} data-testid="step-up-error" />
          </form>
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter className="mt-5.5 gap-2.5 border-t-0 [&>*]:min-h-11 [&>*]:flex-[1_1_8.75rem]">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={submitting}
            data-testid="step-up-dialog-dismiss"
          >
            {t(keys.cancel)}
          </Button>
          <Button
            type="submit"
            form={formId}
            disabled={submitDisabled}
            isLoading={submitting}
            data-testid="step-up-submit"
          >
            {submitting ? t(keys.verifying) : t(keys.verify)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
