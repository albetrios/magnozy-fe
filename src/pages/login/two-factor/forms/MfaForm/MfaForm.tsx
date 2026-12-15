import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { type Ref, type RefObject, useEffect, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { translateFormMessage } from '@/lib/i18n/translate-form-message.ts';
import { cn } from '@/lib/utils.ts';
import { authApi } from '@/shared/api/auth-api.ts';
import {
  formatRecoveryCode,
  type MfaVerifyInput,
  mfaVerifySchema,
} from '@/shared/api/auth-contracts.ts';
import {
  clearMfaHandoff,
  readMfaChallenge,
  readMfaHandoff,
} from '@/shared/auth/mfa-handoff.ts';
import { safeRedirect } from '@/shared/auth/redirect-safety.ts';
import { establishSession } from '@/shared/auth/service.ts';
import { PublicCardHeader } from '@/shared/components/PublicFrame/index.ts';
import { TotpCodeInput } from '@/shared/components/TotpCodeInput/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { FIELD_FOCUS_CLASS } from '@/shared/components/ui/field-text-size.ts';
import { Switch } from '@/shared/components/ui/switch.tsx';
import { apiErrorReasonOf } from '@/shared/errors/HttpError.ts';
import { resetFormInPlace } from '@/shared/hooks/useEditingRecord/index.ts';
import { ChevronLeft, Lock } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  AUTH_KEYS,
  AUTH_MFA_RECOVERY_MAX_LENGTH,
  AUTH_NS,
  MFA_TEST_IDS,
} from '../../two-factor.constants.ts';
import { mfaErrorMessage } from './mfa-error-message.ts';

type LocationState = { mfaToken?: string; redirect?: string };

/** Duration of the wrong-code shake; matches the `animate-otp-shake` keyframes. */
const OTP_SHAKE_MS = 450;

/** The first factor's hand-off: router state first, else this tab's stash. */
function pendingSecondFactor(state: LocationState | undefined) {
  const handoff = readMfaHandoff();
  return {
    mfaToken: state?.mfaToken ?? handoff.mfaSessionToken,
    redirectTarget: state?.redirect ?? handoff.redirect,
  };
}

/**
 * The two-factor sign-in form: takes an authenticator or recovery code for the pending
 * MFA session, offers "trust this device", and on success finishes sign-in and navigates
 * to the redirect target.
 */
export function MfaForm() {
  const { t } = useTranslation(AUTH_NS);
  const [apiError, setApiError] = useState<string | null>(null);
  const [otpShake, setOtpShake] = useState(false);
  const otpShakeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const otpShakeFrameRef = useRef<number | null>(null);
  /**
   * Synchronous single-flight latch (house rule 1). `isSubmitting` only flips on
   * the next render, so a double-click — or a second `onComplete` from the code
   * boxes — slips through in the frame before it lands. The MFA session token is
   * SINGLE USE: the second request spends a token magnozy-be has already burned, so
   * a duplicate does not just waste a round trip, it fails the login outright.
   */
  const verifyingRef = useRef(false);
  /**
   * Replay-safe shake, owned so it can be restarted and released. A bare
   * `setTimeout` held no id: a second wrong code inside the window re-set an
   * already-true flag (no class change, so no replay), the first timer then
   * cleared the shake mid-way through the second attempt, and leaving the
   * screen fired `setOtpShake` on an unmounted component. Same defect as the
   * email panel's (LOGIN-8) — this is its second site.
   *
   * The frame that re-adds the class is owned as well as the timer. Releasing
   * only the timer left a gap: leave while the frame was still pending and it ran
   * afterwards, starting a timer nobody owned — in tests it fired after jsdom was
   * torn down, failing the run with `window is not defined`.
   */
  const startOtpShake = () => {
    if (otpShakeFrameRef.current !== null) cancelAnimationFrame(otpShakeFrameRef.current);
    if (otpShakeTimerRef.current) clearTimeout(otpShakeTimerRef.current);
    setOtpShake(false);
    // Next frame, so the class is genuinely removed and re-added.
    otpShakeFrameRef.current = requestAnimationFrame(() => {
      otpShakeFrameRef.current = null;
      setOtpShake(true);
      otpShakeTimerRef.current = setTimeout(() => {
        otpShakeTimerRef.current = null;
        setOtpShake(false);
      }, OTP_SHAKE_MS);
    });
  };

  useEffect(
    () => () => {
      if (otpShakeFrameRef.current !== null) {
        cancelAnimationFrame(otpShakeFrameRef.current);
        otpShakeFrameRef.current = null;
      }
      if (otpShakeTimerRef.current) {
        clearTimeout(otpShakeTimerRef.current);
        otpShakeTimerRef.current = null;
      }
    },
    [],
  );
  /**
   * Stays true from a successful verify until this component unmounts. Awaiting
   * `navigate()` is not enough on its own — React can paint between the verify
   * resolving and the route swapping, which is what flipped "Verifying..." back
   * to an armed "Verify" and invited the duplicate submit.
   */
  const [handedOff, setHandedOff] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { mfaToken, redirectTarget } = pendingSecondFactor(
    location.state as LocationState | undefined,
  );
  // A reloaded tab has no hand-off: ask magnozy-be whether the httpOnly `mfa_challenge`
  // cookie still holds a pending challenge (B16). If it does, verify without a token.
  const cookieChallenge = useQuery({
    queryKey: ['auth', 'mfa-challenge'],
    queryFn: readMfaChallenge,
    enabled: !mfaToken,
    retry: false,
    staleTime: 0,
  });
  /** The token to verify with: the hand-off's, `''` for the cookie, or none (expired). */
  // The hand-off reads `''` when nothing is stashed, so test for an empty token, not `undefined`.
  let verifyToken: string | undefined;
  if (mfaToken) verifyToken = mfaToken;
  else if (cookieChallenge.data) verifyToken = '';

  const form = useForm<MfaVerifyInput>({
    resolver: zodResolver(mfaVerifySchema),
    // Trust defaults ON (prototype + schema, B T1): a person who passes 2FA on their own
    // browser rarely wants to be asked again tomorrow.
    defaultValues: { code: '', useRecoveryCode: false, trustDevice: true },
  });
  const { control, handleSubmit, setValue, formState } = form;
  const { errors, isSubmitting } = formState;
  // `useWatch`, not `watch()`: the React Compiler cannot memoize around the value
  // `watch()` returns, so it skipped this whole component.
  const useRecovery = useWatch({ control, name: 'useRecoveryCode' }) ?? false;
  const trustDevice = useWatch({ control, name: 'trustDevice' }) ?? true;
  /** Verify in flight, or verified and on its way out. Nothing here stays live. */
  const pending = isSubmitting || handedOff;
  const formRef = useRef<HTMLFormElement>(null);
  // two-factor.md: the first box (or the recovery field) has focus on arrival
  // and after switching between the two.
  useEffect(() => {
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [useRecovery]);
  useFocusOnRefusal(formRef, apiError ?? errors.code?.message ?? null, pending);

  const onSubmit = async (data: MfaVerifyInput) => {
    // The latch, not `disabled`, is what guarantees one gesture spends one token.
    if (verifyingRef.current) return;
    verifyingRef.current = true;

    setApiError(null);
    if (verifyToken === undefined) {
      verifyingRef.current = false;
      setApiError(t(AUTH_KEYS.mfa.errors.sessionExpired));
      return;
    }
    try {
      const { accessToken } = await authApi.mfaVerify(data, verifyToken);
      // Verified. The token is spent and the route is about to change: hold the
      // pending state (latch NOT released) so the form cannot be re-armed.
      setHandedOff(true);
      clearMfaHandoff();
      await establishSession(accessToken);
      notify.success(
        t(data.trustDevice ? AUTH_KEYS.mfa.welcomeTrusted : AUTH_KEYS.mfa.welcome),
      );
      await navigate({ to: safeRedirect(redirectTarget) ?? '/', replace: true });
    } catch (err) {
      // Only a failure re-arms the form — the user needs a fresh code either way.
      verifyingRef.current = false;
      setHandedOff(false);
      // The first-factor session is spent or gone: start over (two-factor.md T7).
      if (apiErrorReasonOf(err) === 'mfa_session_invalid') {
        clearMfaHandoff();
        notify.error(t(AUTH_KEYS.mfa.errors.sessionExpired));
        await navigate({ to: '/login', replace: true });
        return;
      }
      setValue('code', '');
      if (!useRecovery) startOtpShake();
      setApiError(mfaErrorMessage(err, useRecovery));
    }
  };

  // Checking the cookie for a reloaded tab: show nothing for that one round trip.
  if (!mfaToken && cookieChallenge.isPending) return null;
  if (verifyToken === undefined) {
    return (
      <div className="flex flex-col gap-5" data-testid={MFA_TEST_IDS.form}>
        <PublicCardHeader
          size="display"
          title={t(AUTH_KEYS.mfa.sessionExpiredHeading)}
          description={t(AUTH_KEYS.mfa.sessionExpiredSubheading)}
        />
        <Button asChild className="w-full">
          <Link to="/login">{t(AUTH_KEYS.common.signIn)}</Link>
        </Button>
      </div>
    );
  }

  const codeKey = codeIssueKey(errors.code?.message, useRecovery);
  const message = apiError ?? translateFormMessage(codeKey) ?? null;

  const switchMode = () => {
    // A fresh mode starts clean, as if never submitted (no re-validation on change).
    const fresh = { code: '', useRecoveryCode: !useRecovery, trustDevice };
    resetFormInPlace(form, fresh, { keepDefaultValues: true });
    setApiError(null);
  };

  return (
    <div className="flex flex-col" data-testid={MFA_TEST_IDS.form}>
      <TwoFactorHeader recovery={useRecovery} />

      <form
        ref={formRef}
        className="mt-6 flex flex-col"
        // Bound at submit time, not during render: `onSubmit` reads refs, and
        // handing a ref-reading callback to `handleSubmit()` during render is what
        // react-hooks/refs forbids.
        onSubmit={(event) => void handleSubmit(onSubmit)(event)}
        noValidate
      >
        {useRecovery ? (
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <RecoveryCodeInput
                value={field.value}
                onBlur={field.onBlur}
                inputRef={field.ref}
                onChange={(next) => {
                  field.onChange(next);
                  if (apiError) setApiError(null);
                }}
                disabled={pending}
                invalid={message !== null}
              />
            )}
          />
        ) : (
          <Controller
            name="code"
            control={control}
            render={({ field }) => (
              <TotpCodeInput
                id="mfa-code"
                value={field.value}
                onChange={(next) => {
                  field.onChange(next);
                  if (apiError) setApiError(null);
                }}
                onComplete={() => {
                  // Belt to `disabled`'s braces: a paste that lands in the
                  // same frame as the first submit never reaches the API.
                  if (verifyingRef.current) return;
                  handleSubmit(onSubmit)().catch(() => {
                    /* onSubmit maps its own errors to form state */
                  });
                }}
                disabled={pending}
                invalid={message !== null}
                shake={otpShake}
                layout="boxes"
                testId={MFA_TEST_IDS.code}
                aria-label={t(AUTH_KEYS.mfa.codeLabel)}
              />
            )}
          />
        )}
        {message ? (
          <p
            id="mfa-code-error"
            role="alert"
            className="text-destructive mt-2.5 text-[0.8125rem] font-medium"
            data-testid={MFA_TEST_IDS.formError}
          >
            {message}
          </p>
        ) : null}

        <TrustDeviceSwitch
          checked={trustDevice}
          onCheckedChange={(checked) => setValue('trustDevice', checked)}
          disabled={pending}
        />

        {/* `isLoading`: the shared Button renders the spinner, sets `disabled` AND
            `aria-busy` from the one prop, so a slow verify never reads as dead. */}
        <Button
          type="submit"
          className="mt-3 h-13 w-full rounded-lg text-[0.9375rem] font-bold hover:brightness-115"
          isLoading={pending}
          data-testid={MFA_TEST_IDS.submit}
        >
          {pending ? t(AUTH_KEYS.mfa.verifying) : t(AUTH_KEYS.mfa.submit)}
        </Button>

        <Button
          type="button"
          variant="link"
          className="text-primary hover:text-primary/80 mt-4 h-auto self-center p-0 text-[0.84375rem] font-semibold underline underline-offset-3"
          disabled={pending}
          onClick={switchMode}
          data-testid={MFA_TEST_IDS.toggleRecovery}
        >
          {useRecovery ? t(AUTH_KEYS.mfa.useAuthenticator) : t(AUTH_KEYS.mfa.useRecovery)}
        </Button>
      </form>
    </div>
  );
}

/**
 * The code field's error key: an empty field reads as the mode's own line (two-factor.md:
 * "Enter all 6 digits." / "Enter the full recovery code."), never the generic "Code is required".
 */
function codeIssueKey(key: string | undefined, recovery: boolean): string | undefined {
  if (key !== AUTH_KEYS.validation.codeRequired) return key;
  return recovery
    ? AUTH_KEYS.validation.mfaRecoveryFormat
    : AUTH_KEYS.validation.mfaTotpFormat;
}

/** Back to sign in, the butter lock tile, the heading and the mode's one line. */
function TwoFactorHeader({ recovery }: { recovery: boolean }) {
  const { t } = useTranslation(AUTH_NS);
  return (
    <>
      <Button
        asChild
        variant="ghost"
        className="text-muted-foreground hover:bg-muted -ms-3 min-h-10 self-start rounded-md px-3 text-[0.84375rem] font-semibold"
      >
        <Link to="/login" data-testid={MFA_TEST_IDS.back}>
          <ChevronLeft aria-hidden="true" className="size-4 rtl:-scale-x-100" />
          {t(AUTH_KEYS.mfa.back)}
        </Link>
      </Button>

      <span
        aria-hidden="true"
        className="bg-tone-butter text-tone-butter-foreground mt-3 grid size-14.5 -rotate-6 place-items-center rounded-xl"
      >
        <Lock className="size-7" />
      </span>
      <h1 className="font-heading mt-5 text-[clamp(1.875rem,4.6vw,2.375rem)] leading-[1.05] font-extrabold tracking-[-0.04em] text-balance">
        {t(AUTH_KEYS.mfa.heading)}
      </h1>
      <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal text-pretty">
        {recovery ? t(AUTH_KEYS.mfa.recoveryHint) : t(AUTH_KEYS.mfa.authenticatorHint)}
      </p>
    </>
  );
}

/** The recovery field: DM Mono 20px, centred, grouped in fours as it is typed. */
function RecoveryCodeInput({
  value,
  onChange,
  onBlur,
  inputRef,
  disabled,
  invalid,
}: {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  inputRef: Ref<HTMLInputElement>;
  disabled: boolean;
  invalid: boolean;
}) {
  const { t } = useTranslation(AUTH_NS);
  return (
    <input
      id="mfa-code"
      type="text"
      spellCheck={false}
      autoCapitalize="characters"
      autoComplete="off"
      inputMode="text"
      placeholder={t(AUTH_KEYS.mfa.recoveryPlaceholder)}
      maxLength={AUTH_MFA_RECOVERY_MAX_LENGTH}
      disabled={disabled}
      aria-label={t(AUTH_KEYS.mfa.recoveryCodeLabel)}
      aria-invalid={invalid}
      aria-describedby={invalid ? 'mfa-code-error' : undefined}
      data-testid={MFA_TEST_IDS.code}
      value={value}
      onBlur={onBlur}
      ref={inputRef}
      onChange={(event) => onChange(formatRecoveryCode(event.target.value))}
      data-slot="input"
      className={cn(
        'border-border bg-card aria-invalid:border-destructive min-h-15 w-full rounded-md border-[1.5px] px-4 py-3 text-center font-mono text-xl tracking-[0.12em] uppercase transition-[border-color,box-shadow] duration-150 outline-none',
        FIELD_FOCUS_CLASS,
      )}
    />
  );
}

/**
 * two-factor.md "Code wrong" / "Recovery incomplete": the field is cleared or
 * flagged and focus goes back to it (box 1), so the next try starts there —
 * once per refusal, after the verify has re-enabled the form.
 */
function useFocusOnRefusal(
  formRef: RefObject<HTMLFormElement | null>,
  refusal: string | null,
  pending: boolean,
) {
  useEffect(() => {
    if (refusal === null || pending) return;
    formRef.current?.querySelector('input')?.focus({ preventScroll: true });
  }, [formRef, refusal, pending]);
}

/** "Trust this device for 30 days" — the green switch; the label is the row's hit area. */
function TrustDeviceSwitch({
  checked,
  onCheckedChange,
  disabled,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled: boolean;
}) {
  const { t } = useTranslation(AUTH_NS);
  return (
    <div className="mt-3 flex min-h-12 items-center gap-3 text-sm font-medium">
      <Switch
        id="mfa-trust-device"
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        data-testid={MFA_TEST_IDS.trust}
      />
      <label
        htmlFor="mfa-trust-device"
        className="flex min-h-12 flex-1 cursor-pointer items-center"
      >
        {t(AUTH_KEYS.mfa.trust)}
      </label>
    </div>
  );
}
