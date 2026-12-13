import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { type SubmitEventHandler, useEffect, useRef, useState } from 'react';
import { type FieldError, useForm, type UseFormRegister } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { queryClient } from '@/core/http/queryClient.ts';
import { translateFormMessage } from '@/lib/i18n/translate-form-message.ts';
import { warmSignedInShell } from '@/lib/signed-in-shell-warmup.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';
import { authApi, MfaRequiredError } from '@/shared/api/auth-api.ts';
import {
  AUTH_EMAIL_VERIFICATION_CODE_LENGTH,
  AUTH_KEYS,
  AUTH_NS,
} from '@/shared/auth/auth-shell.constants.ts';
import { CaptchaSlot } from '@/shared/auth/captcha/CaptchaSlot.tsx';
import { useCaptchaIntent } from '@/shared/auth/captcha/useCaptchaIntent/index.ts';
import { stashMfaHandoff } from '@/shared/auth/mfa-handoff.ts';
import { isSafeRedirectPath } from '@/shared/auth/redirect-safety.ts';
import { establishSession } from '@/shared/auth/service.ts';
import { DrawerInput } from '@/shared/components/DrawerField/drawer-text-controls.tsx';
// The field and its input by their own modules: the sign-in chunk stays free of the drawer controls.
import { DrawerField } from '@/shared/components/DrawerField/DrawerField.tsx';
import { TotpCodeInput } from '@/shared/components/TotpCodeInput/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { FormError } from '@/shared/forms/FormError/index.ts';
import { useCooldownClock } from '@/shared/hooks/useCooldownClock/index.ts';
import { ArrowRight, ChevronLeft } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { type MeContext, meContextQueryKey } from '@/shared/tenancy/me-context.ts';
import { resolveRootTargetWithInvitations } from '@/shared/tenancy/organization-resolver.ts';

import { looksLikeEmail } from './auth-email-shape.ts';
import {
  AUTH_CHALLENGE_KEYS,
  AUTH_EMAIL_VERIFICATION_CODE_RESEND_COOLDOWN_MS,
  AUTH_FORM_TEST_IDS,
} from './auth-form.constants.ts';
import {
  type AuthContinuePending,
  authEmailPanelIsBlocked,
  authMethodIsLoading,
} from './auth-form-pending.ts';
import { AuthLegalNotice } from './components/AuthLegalNotice/index.ts';
import { AuthMethodButton } from './components/AuthMethodButton/index.ts';
import { AuthWelcomeHeader } from './components/AuthWelcomeHeader/index.ts';

/** The server names the resend wait (D39); the constant only covers a response without it. */
function resendWaitMs(resendAfterSeconds: number | undefined): number {
  return resendAfterSeconds === undefined
    ? AUTH_EMAIL_VERIFICATION_CODE_RESEND_COOLDOWN_MS
    : resendAfterSeconds * 1000;
}

function resendSecondsLeft(remainingMs: number): number {
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

/** Duration of the wrong-code shake; matches the `animate-otp-shake` keyframes. */
const CODE_SHAKE_MS = 450;

/** The resend link (sign-in.md "Links"): primary ink, a 1.5px underline that thickens on hover. */
const inlineLinkClassName =
  'text-primary hover:text-primary/80 h-auto p-0 text-[0.8125rem] font-semibold underline decoration-[1.5px] underline-offset-3 hover:decoration-2 disabled:pointer-events-none disabled:opacity-50';

const emailOnlySchema = z.object({
  email: z
    .string()
    .trim()
    .max(254, 'validation.invalidEmail')
    .refine(looksLikeEmail, 'validation.invalidEmail'),
});

type EmailOnlyInput = z.infer<typeof emailOnlySchema>;

function getRedirectPath(location: {
  search?: unknown;
  state?: unknown;
}): string | undefined {
  const search = location.search as { redirect?: string } | undefined;
  if (
    search?.redirect &&
    typeof search.redirect === 'string' &&
    isSafeRedirectPath(search.redirect)
  ) {
    return search.redirect;
  }
  const state = location.state as { from?: { pathname?: string } } | undefined;
  if (
    state?.from?.pathname &&
    typeof state.from.pathname === 'string' &&
    isSafeRedirectPath(state.from.pathname)
  ) {
    return state.from.pathname;
  }
  return undefined;
}

/**
 * Send the just-authenticated user straight to their resolved destination.
 *
 * We deliberately do NOT navigate to `/` and let the index resolver decide: the
 * `/` resolver re-runs `hydrateSessionContext()` (a redundant me/context fetch —
 * `establishSession` populated it moments ago) and then throws a second redirect,
 * and `/login` stays mounted for that whole round-trip — the "flash of login"
 * after entering the code. `resolveRootTargetWithInvitations` is the exact decision the
 * resolver makes, run here on the context we already hold. A fresh signup still routes to
 * onboarding before any saved `redirect` — unless they were invited and have no organization,
 * when the picker lists their invitations first.
 */
async function navigateAfterEmailLogin(
  navigate: ReturnType<typeof useNavigate>,
  location: ReturnType<typeof useLocation>,
): Promise<void> {
  const ctx = queryClient.getQueryData<MeContext>(meContextQueryKey);
  // With pending invitations and no organization, the picker lists them before onboarding.
  const rootTarget = ctx
    ? await resolveRootTargetWithInvitations(ctx)
    : ({ to: '/' } as const);
  if (rootTarget.to === '/onboarding') {
    // Forward the saved deep link through the wizard instead of dropping it —
    // finishing onboarding returns the user to the page they signed in for.
    const savedRedirect = getRedirectPath(location);
    return navigate({
      to: '/onboarding',
      search: savedRedirect ? { redirect: savedRedirect } : undefined,
      replace: true,
    });
  }
  const redirectPath = getRedirectPath(location);
  if (redirectPath) {
    return navigate({ to: redirectPath, replace: true });
  }
  if (rootTarget.to === '/organization/$organizationSlug') {
    return navigate({ to: rootTarget.to, params: rootTarget.params, replace: true });
  }
  return navigate({ to: rootTarget.to, replace: true });
}

/**
 * Replay-safe shake. The timer id is held so a rapid second failure can
 * restart the animation instead of being swallowed by the first timer, and so
 * it can be released on unmount — previously a bare `window.setTimeout` fired
 * `setCodeShake` on an unmounted component when the user left inside the
 * 450ms window (LOGIN-8).
 *
 * The frame that re-adds the class is owned too: releasing only the timer let
 * a frame still pending at unmount run afterwards and start a timer nobody
 * owned.
 */
function useCodeShake() {
  const [codeShake, setCodeShake] = useState(false);
  const codeShakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const codeShakeFrameRef = useRef<number | null>(null);

  const startCodeShake = () => {
    if (codeShakeFrameRef.current !== null)
      cancelAnimationFrame(codeShakeFrameRef.current);
    if (codeShakeTimerRef.current) clearTimeout(codeShakeTimerRef.current);
    setCodeShake(false);
    // Next frame, so the class is genuinely removed and re-added — otherwise a
    // second failure re-sets an already-true flag and the animation never replays.
    codeShakeFrameRef.current = requestAnimationFrame(() => {
      codeShakeFrameRef.current = null;
      setCodeShake(true);
      codeShakeTimerRef.current = setTimeout(() => {
        codeShakeTimerRef.current = null;
        setCodeShake(false);
      }, CODE_SHAKE_MS);
    });
  };

  useEffect(
    () => () => {
      if (codeShakeFrameRef.current !== null) {
        cancelAnimationFrame(codeShakeFrameRef.current);
        codeShakeFrameRef.current = null;
      }
      if (codeShakeTimerRef.current) {
        clearTimeout(codeShakeTimerRef.current);
        codeShakeTimerRef.current = null;
      }
    },
    [],
  );

  return { codeShake, startCodeShake };
}

/** "Didn't get it? Resend code", the wait before it, or "Sending…" while it re-sends. */
function ResendHint({
  sending,
  onCooldown,
  remainingMs,
  disabled,
  onResend,
}: {
  sending: boolean;
  onCooldown: boolean;
  remainingMs: number;
  disabled: boolean;
  onResend: () => void;
}) {
  const { t } = useTranslation(AUTH_NS);
  if (sending) {
    return (
      <p className="text-muted-foreground text-[0.8125rem]">
        {t(AUTH_KEYS.common.sendingEllipsis)}
      </p>
    );
  }
  if (onCooldown) {
    return (
      <p
        className="text-muted-foreground text-[0.8125rem] tabular-nums"
        data-testid="auth-email-resend-countdown"
      >
        {t(AUTH_KEYS.auth.email.resendWait, { count: resendSecondsLeft(remainingMs) })}
      </p>
    );
  }
  return (
    <Button
      type="button"
      variant="link"
      className={inlineLinkClassName}
      disabled={disabled}
      onClick={onResend}
      data-testid={AUTH_FORM_TEST_IDS.emailResend}
    >
      {t(AUTH_KEYS.auth.email.resendCode)}
    </Button>
  );
}

/** "Change email" — back to the email step, the typed address kept. */
function ChangeEmailButton({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  const { t } = useTranslation(AUTH_NS);
  return (
    <Button
      type="button"
      variant="ghost"
      className="text-muted-foreground hover:bg-muted -ms-3 min-h-10 self-start rounded-md px-3 text-[0.84375rem] font-semibold"
      disabled={disabled}
      onClick={onClick}
      data-testid={AUTH_FORM_TEST_IDS.emailChange}
    >
      <ChevronLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
      {t(AUTH_KEYS.auth.email.changeEmail)}
    </Button>
  );
}

/** The six code boxes with the line under them. */
function CodeEntry({
  value,
  onChange,
  onComplete,
  disabled,
  shake,
  error,
  info,
  onEnter,
}: {
  value: string;
  onChange: (value: string) => void;
  onComplete: (value: string) => void;
  /** Enter in the boxes verifies (sign-in.md, Keyboard). */
  onEnter: () => void;
  disabled: boolean;
  shake: boolean;
  error: string | null;
  info: string | null;
}) {
  const { t } = useTranslation(AUTH_NS);
  const entryRef = useRef<HTMLDivElement>(null);
  // sign-in.md: on entering the Code step focus goes to box 1.
  useEffect(() => {
    entryRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, []);
  // sign-in.md "Code wrong": the boxes clear and focus goes back to box 1, so
  // the next attempt starts where the first did (the verify disabled the boxes).
  useEffect(() => {
    if (error === null || disabled) return;
    entryRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [error, disabled]);
  return (
    <div className="mt-6" ref={entryRef}>
      {/* A one-field form: Enter in the boxes submits it, as the button does. */}
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          onEnter();
        }}
      >
        <TotpCodeInput
          value={value}
          onChange={onChange}
          onComplete={onComplete}
          disabled={disabled}
          invalid={error !== null}
          shake={shake}
          layout="boxes"
          testId={AUTH_FORM_TEST_IDS.emailCode}
          aria-label={t(AUTH_KEYS.auth.email.codeAria)}
        />
      </form>
      <CodeMessage error={error} info={info} />
    </div>
  );
}

/** Under the code boxes: the refusal (`role="alert"`, danger) or the resend note (live). */
function CodeMessage({ error, info }: { error: string | null; info: string | null }) {
  if (error) {
    return (
      <p
        role="alert"
        className="text-destructive mt-2.5 text-[0.8125rem] font-medium"
        data-testid={AUTH_FORM_TEST_IDS.emailCodeMessage}
      >
        {error}
      </p>
    );
  }
  if (!info) return null;
  return (
    <p
      role="status"
      className="text-success mt-2.5 text-[0.8125rem] font-medium"
      data-testid={AUTH_FORM_TEST_IDS.emailCodeMessage}
    >
      {info}
    </p>
  );
}

/** The first step: the email field, its captcha slot and "Continue with email". */
function EmailStepForm({
  formError,
  register,
  emailError,
  disabled,
  isSubmitting,
  pending,
  captchaActive,
  onSubmit,
  onInteract,
}: {
  formError: string | null;
  register: UseFormRegister<EmailOnlyInput>;
  emailError: FieldError | undefined;
  disabled: boolean;
  isSubmitting: boolean;
  pending: AuthContinuePending | null;
  captchaActive: boolean;
  onSubmit: SubmitEventHandler<HTMLFormElement>;
  onInteract: (() => void) | undefined;
}) {
  const { t } = useTranslation(AUTH_NS);
  const formRef = useRef<HTMLFormElement>(null);
  // sign-in.md: the email field has focus on arrival and again after "Change email".
  useEffect(() => {
    formRef.current
      ?.querySelector<HTMLInputElement>('#auth-email')
      ?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="space-y-4" data-testid={AUTH_FORM_TEST_IDS.emailPanel}>
      <FormError message={formError} data-testid={AUTH_FORM_TEST_IDS.emailErrorBanner} />
      {/* `noValidate`: the field's own check ("Enter a valid email address.") speaks,
          never the browser's bubble. */}
      <form ref={formRef} onSubmit={onSubmit} noValidate>
        <div className="space-y-4">
          <DrawerField
            label={t(AUTH_KEYS.auth.email.label)}
            htmlFor="auth-email"
            error={translateFormMessage(emailError?.message)}
            errorTestId={AUTH_FORM_TEST_IDS.emailError}
          >
            <DrawerInput
              id="auth-email"
              type="email"
              placeholder={t(AUTH_KEYS.auth.email.placeholder)}
              autoComplete="email"
              maxLength={254}
              // sign-in.md: 52px, 1.5px edge, radius 12, 16px type, on the card colour; the edge turns danger on error.
              data-slot="input"
              // While the code is on its way the typed address stays in full ink (H: sending-code).
              className="bg-card dark:bg-card disabled:bg-card dark:disabled:bg-card focus-visible:border-primary h-13 rounded-md border-[1.5px] px-4 text-base transition-[border-color,box-shadow] duration-150 disabled:opacity-100"
              aria-invalid={!!emailError}
              disabled={disabled}
              data-testid={AUTH_FORM_TEST_IDS.email}
              {...register('email')}
              onFocus={() => onInteract?.()}
            />
          </DrawerField>

          {/* Between the email field and its button: the challenge belongs to the
              action below it, and appearing here keeps it in the reading order the
              user is already following. Active only while THIS step raised it. */}
          {/* `empty:hidden`: an idle slot takes no gap in the stack. */}
          <CaptchaSlot
            active={captchaActive}
            testId={AUTH_FORM_TEST_IDS.captchaSlot}
            className="empty:hidden"
          />

          <AuthMethodButton
            type="submit"
            variant="default"
            target={{ method: 'email-send' }}
            pending={pending}
            label={t(AUTH_KEYS.auth.emailContinue)}
            trailingIcon={
              <ArrowRight aria-hidden="true" className="size-4.25 rtl:-scale-x-100" />
            }
            extraDisabled={isSubmitting}
            testId={AUTH_FORM_TEST_IDS.emailSubmit}
          />
        </div>
      </form>
      <AuthLegalNotice />
    </div>
  );
}

type AuthEmailPanelProps = {
  pending?: AuthContinuePending | null;
  onPendingChange?: (pending: AuthContinuePending | null) => void;
  onInteract?: () => void;
  onStepChange?: (step: 'email' | 'verify', email?: string) => void;
};

/** Email sign-in panel: asks for an email, sends a one-time code and verifies it. */
export function AuthEmailPanel({
  pending = null,
  onPendingChange,
  onInteract,
  onStepChange,
}: AuthEmailPanelProps) {
  const { t } = useTranslation(AUTH_NS);
  const [step, setStep] = useState<'email' | 'verify'>('email');
  const [submittedEmail, setSubmittedEmail] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const { codeShake, startCodeShake } = useCodeShake();
  // Inline error surface — the reliable one. Toasts fired from this submit's
  // async catch can be dropped by sonner (created into history but never made
  // active), so a failed send/verify would otherwise give the user NO feedback.
  const [formError, setFormError] = useState<string | null>(null);
  // The verify step's live note under the boxes ("A new code is on its way.").
  const [codeInfo, setCodeInfo] = useState<string | null>(null);
  const [resendCooldownUntil, setResendCooldownUntil] = useState<number | null>(null);
  const resendCooldownNow = useCooldownClock(resendCooldownUntil);
  const { challengeFor, ensureToken } = useCaptchaIntent();
  const emailBlocked = authEmailPanelIsBlocked(pending);
  const emailSendLoading = authMethodIsLoading(pending, { method: 'email-send' });
  const emailVerifyLoading = authMethodIsLoading(pending, { method: 'email-verify' });
  const navigate = useNavigate();
  const location = useLocation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailOnlyInput>({
    resolver: zodResolver(emailOnlySchema),
    defaultValues: { email: '' },
  });

  // `pending` is React state: two clicks in the same frame both read the stale
  // value and both get through. These flip synchronously inside the handler, so a
  // double click cannot start a second request (agent-os/rules/fe-resilient-interactions.mdc).
  const sendingRef = useRef(false);
  const verifyingRef = useRef(false);

  // Surface a failure on BOTH the reliable inline banner and the toast.
  const surfaceError = (err: unknown) => {
    const message = mapFrontendError(err);
    setFormError(message);
    notify.error(message);
  };

  const sendCode = async (email: string) => {
    const value = email.trim();
    if (!value) return;
    if (
      step === 'verify' &&
      resendCooldownUntil !== null &&
      resendCooldownNow < resendCooldownUntil
    ) {
      return;
    }
    if (pending || sendingRef.current) return;
    sendingRef.current = true;
    const isResend = step === 'verify';
    setFormError(null);
    setCodeInfo(null);
    onPendingChange?.({ method: 'email-send' });
    /*
     * Submitting an email is a declaration of intent to sign in, and the user is
     * about to spend seconds hunting a six-character code in their inbox. Warm the
     * chunks that sign-in lands on during that dead air, rather than after the
     * post-login navigation when they are already watching a transition.
     * Deliberately not awaited: this must never delay the code being sent.
     */
    warmSignedInShell();
    try {
      // Blocked until the captcha is satisfied — but blocked HERE, with the
      // challenge on screen beside the button, rather than by a disabled control
      // the user cannot press and cannot interrogate.
      if (!(await ensureToken(AUTH_CHALLENGE_KEYS.emailSend))) return;
      const { debug_verification_code, resend_after_seconds } =
        await authApi.emailVerificationCodeSend(value);
      captureAnalyticsEvent(ANALYTICS_EVENTS.authEmailCodeSent, { step: 'verify' });
      setSubmittedEmail(value);
      // Local/TEST_MODE convenience: meepzo-be echoes the freshly issued code only when
      // its TEST_MODE is on (never in production), so its presence is the gate — prefill
      // the verify step when it's there, otherwise start empty for normal manual entry.
      setVerificationCode(debug_verification_code ?? '');
      setStep('verify');
      // Told to the parent HERE, not from an effect. Reporting it after commit
      // meant this panel rendered the verify step while the parent still showed
      // the welcome header, the OAuth buttons and the divider — one frame of the
      // code boxes sitting under the method picker, then a visible collapse
      // (LOGIN-6). Both states now land in the same commit.
      onStepChange?.('verify', value);

      setResendCooldownUntil(Date.now() + resendWaitMs(resend_after_seconds));
      // The first send is announced by the step itself ("We sent a 6-digit code to …");
      // a resend says so under the boxes.
      if (isResend) setCodeInfo(t(AUTH_KEYS.auth.email.resent));
    } catch (err) {
      surfaceError(err);
    } finally {
      sendingRef.current = false;
      onPendingChange?.(null);
    }
  };

  const onEmailSubmit = (data: EmailOnlyInput) => sendCode(data.email);

  const verifyCode = async (verificationCodeOverride?: string) => {
    const email = submittedEmail.trim();
    const value = (verificationCodeOverride ?? verificationCode).trim();
    if (verifyingRef.current || emailVerifyLoading || pending) return;
    // The button is never disabled (sign-in.md): a short code says what is missing.
    if (value.length !== AUTH_EMAIL_VERIFICATION_CODE_LENGTH) {
      setCodeInfo(null);
      setFormError(t(AUTH_KEYS.auth.email.codeShort));
      return;
    }
    verifyingRef.current = true;
    setFormError(null);
    setCodeInfo(null);
    onPendingChange?.({ method: 'email-verify' });

    // Releases the screen back to the user. Reached ONLY when this attempt failed
    // and there is something they can still do here.
    const handBack = () => {
      verifyingRef.current = false;
      onPendingChange?.(null);
    };

    try {
      // Same contract as the send step: the click carries the captcha wait, and a
      // challenge — if Cloudflare demands one — appears above this button rather
      // than the button greying out with nothing to act on. `handBack` releases
      // the screen when the user does not complete it.
      if (!(await ensureToken(AUTH_CHALLENGE_KEYS.emailVerify))) {
        handBack();
        return;
      }
      const { accessToken } = await authApi.emailLogin({ email, code: value });
      await establishSession(accessToken);
      captureAnalyticsEvent(ANALYTICS_EVENTS.authEmailCodeVerified);
      captureAnalyticsEvent(ANALYTICS_EVENTS.sessionStarted, { method: 'email_code' });
    } catch (err) {
      if (err instanceof MfaRequiredError) {
        const destination = getRedirectPath(location) ?? '/';
        stashMfaHandoff(err.mfaSessionToken, destination);
        // Terminal too — this screen is being replaced by two-factor.
        const toTwoFactor = { to: '/login/two-factor', replace: true } as const;
        await navigate(toTwoFactor).catch((navErr: unknown) => {
          handBack();
          surfaceError(navErr);
        });
        return;
      }
      setVerificationCode('');
      startCodeShake();
      // Under the boxes, never a toast: the refusal belongs to the code just typed.
      setFormError(mapFrontendError(err));
      // An expired code is dead either way: offer a new one at once (sign-in.md).
      if (apiErrorReasonOf(err) === 'code_expired') setResendCooldownUntil(null);
      handBack();
      return;
    }

    // The code was accepted, so this screen is on its way out: `pending` stays set
    // and the button stays disabled until the navigation actually resolves. Clearing
    // it in a `finally` returned a live button and a filled-in code on a screen that
    // was about to disappear — a second click re-sent the already-consumed code and
    // painted a red error over the handoff (LOGIN-5). The destination guards are
    // still awaiting at this point; navigateAfterEmailLogin was fire-and-forget.
    await navigateAfterEmailLogin(navigate, location).catch((navErr: unknown) => {
      // Never strand the user spinning on a dead screen if routing fails.
      handBack();
      surfaceError(navErr);
    });
  };

  const changeEmail = () => {
    setStep('email');
    onStepChange?.('email');
    setVerificationCode('');
    setResendCooldownUntil(null);
    setFormError(null);
    setCodeInfo(null);
  };

  const resendCooldownRemainingMs =
    resendCooldownUntil !== null
      ? Math.max(0, resendCooldownUntil - resendCooldownNow)
      : 0;
  const resendOnCooldown = resendCooldownRemainingMs > 0;

  if (step === 'email') {
    return (
      <EmailStepForm
        formError={formError}
        register={register}
        emailError={errors.email}
        disabled={emailBlocked || emailSendLoading}
        isSubmitting={isSubmitting}
        pending={pending}
        captchaActive={challengeFor === AUTH_CHALLENGE_KEYS.emailSend}
        onSubmit={(event) => {
          // Built at event time, not during render: onEmailSubmit reads the
          // synchronous send guard, and handing a ref-reading callback to a
          // render-time call is what react-hooks/refs-during-render forbids.
          void handleSubmit(onEmailSubmit)(event);
        }}
        onInteract={onInteract}
      />
    );
  }

  return (
    <div className="flex flex-col" data-testid={AUTH_FORM_TEST_IDS.emailVerifyPanel}>
      <ChangeEmailButton
        disabled={emailBlocked || emailSendLoading || emailVerifyLoading}
        onClick={changeEmail}
      />
      <AuthWelcomeHeader variant="emailVerify" email={submittedEmail} className="mt-3" />

      <CodeEntry
        value={verificationCode}
        onChange={(next) => {
          setVerificationCode(next);
          if (formError) setFormError(null);
        }}
        // Auto-submit takes the same route as the button below. Turnstile tokens are
        // single-use and re-mint asynchronously; `verifyCode` resolves the token itself.
        onComplete={(value) => void verifyCode(value)}
        disabled={emailBlocked || emailVerifyLoading}
        shake={codeShake}
        error={formError}
        info={codeInfo}
        onEnter={() => void verifyCode()}
      />
      {/* Same position on the verify step: above the gated button. */}
      <CaptchaSlot
        active={challengeFor === AUTH_CHALLENGE_KEYS.emailVerify}
        testId={AUTH_FORM_TEST_IDS.captchaSlot}
        className="mt-4 empty:hidden"
      />

      <AuthMethodButton
        variant="default"
        target={{ method: 'email-verify' }}
        pending={pending}
        label={t(AUTH_KEYS.auth.email.verifyAndContinue)}
        loadingLabel={t(AUTH_KEYS.common.verifying)}
        className="mt-4.5"
        onClick={() => void verifyCode()}
        testId={AUTH_FORM_TEST_IDS.emailVerify}
      />

      <div className="mt-4 flex justify-center">
        <ResendHint
          sending={emailSendLoading}
          onCooldown={resendOnCooldown}
          remainingMs={resendCooldownRemainingMs}
          disabled={emailBlocked || emailSendLoading || resendOnCooldown}
          onResend={() => void sendCode(submittedEmail)}
        />
      </div>
    </div>
  );
}
