import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import { stepUpWithEmailCode, stepUpWithTotp } from '@/shared/api/step-up-api.ts';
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
import { getRateLimitRetryAfterSeconds } from '@/shared/errors/rate-limit.ts';
import { FormError } from '@/shared/forms/FormError/index.ts';
import { useMfaStatus } from '@/shared/hooks/useMfa/index.ts';
import { ShieldCheck } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

/** The check the card asks for: the authenticator code, or the emailed code. */
export type StepUpFactor = 'totp' | 'email';

export interface StepUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called with the factor checked after the step-up window opens — re-run the gated action here. */
  onVerified: (factor: StepUpFactor) => void;
  /**
   * The factor magnozy-be asked for: `email` when this session's 2FA app is under 3 days old
   * (`email_code_step_up_required`, contract C1) — the app's code is not enough yet.
   */
  requiredFactor?: 'email';
  /**
   * What the person is about to do, finishing "…before you {action}" ("create an API
   * key", md:settings-account.md:74). Defaults to "continue".
   */
  action?: string;
}

/**
 * Which factor to ask for (Round 2 #26, D18): a person with 2FA verifies their authenticator
 * code (magnozy-be refuses their emailed code with `mfa_step_up_required`); everyone else gets
 * the emailed code, for every action — magnozy-be takes it as the STRONG check for a person
 * without settled 2FA (sessions, API keys, sign-in ways). There is no password: sign-in is by
 * email code, and magnozy-be has no password step-up.
 */
function resolveFactor(mfaEnabled: boolean, requiredFactor?: 'email'): StepUpFactor {
  if (requiredFactor) return requiredFactor;
  return mfaEnabled ? 'totp' : 'email';
}

/** The input block for the active factor (TOTP / email code). */
function StepUpFactorFields({
  factor,
  code,
  onCodeChange,
  codeSent,
  isSending,
  onResend,
}: {
  factor: StepUpFactor;
  code: string;
  onCodeChange: (value: string) => void;
  /** A send succeeded (the resend link's `data-code-sent`). */
  codeSent: boolean;
  /** A send is in flight — the link must not fire a second email. */
  isSending: boolean;
  onResend: () => void;
}) {
  const { t } = useTranslation(SETTINGS_NS);
  const keys = SETTINGS_KEYS.security.stepUp;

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
 * the factor for the account ({@link resolveFactor}: the authenticator code with 2FA,
 * else the emailed code), verifies it, then hands control back via `onVerified` so the
 * caller retries the original action. It holds every exit while the factor is being
 * verified. A passkey re-sign-in is not offered here: the emailed code already serves
 * every person without settled 2FA (Round 2 #26, D18).
 */
export function StepUpDialog({
  open,
  onOpenChange,
  onVerified,
  requiredFactor,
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

  /** The 2FA read answered (or the server named the factor) — until then the factor is a guess. */
  const factorResolved = requiredFactor !== undefined || !mfaStatus.isPending;
  const factor = resolveFactor(mfaEnabled, requiredFactor);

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
    // Gated on the 2FA read: sending on a half-known account is the email the
    // user should never have received.
    if (factor === 'email' && !sentForOpen.current && factorResolved) {
      sentForOpen.current = true;
      sendEmailCode();
    }
  }, [open, factor, factorResolved, sendEmailCode]);

  function handleOpenChange(next: boolean) {
    if (!next) {
      setWaitSeconds(null);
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
      if (factor === 'totp') await stepUpWithTotp(code);
      else await stepUpWithEmailCode(code);
      handleOpenChange(false);
      notify.success(t(keys.checked));
      onVerified(factor);
    } catch {
      setError(t(keys.invalid));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const submitDisabled = submitting || !factorResolved || code.length < 6;

  const doing = action ?? t(keys.actionDefault);
  let body = t(keys.bodyEmail, { email, action: doing });
  if (factor === 'totp') body = t(keys.bodyTotp, { action: doing });
  // Why the emailed code when the person has an app: it is under 3 days old (C1).
  else if (requiredFactor === 'email')
    body = t(keys.bodyEmailNewApp, { email, action: doing });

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
                code={code}
                onCodeChange={setCode}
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
