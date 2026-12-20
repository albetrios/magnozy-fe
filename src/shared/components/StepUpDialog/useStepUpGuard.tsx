import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  EMAIL_CODE_STEP_UP_REQUIRED_REASON,
  isStepUpRequiredError,
} from '@/shared/api/step-up-api.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { apiErrorReasonOf, isHttpError } from '@/shared/errors/HttpError.ts';
import { notify } from '@/shared/notify/index.ts';

import { StepUpDialog, type StepUpFactor } from './StepUpDialog.tsx';

interface GuardOptions {
  /** Non-step-up errors land here (step-up 403s never do — they open the dialog). */
  onError?: (error: unknown) => void;
  /** Finishes the card's "…before you {action}" ("create an API key"). */
  stepUpAction?: string;
}

interface PendingStepUp {
  action: () => Promise<unknown>;
  options?: GuardOptions;
  /** The factor the refusal asked for (`email` — a 2FA app under 3 days old, C1). */
  factor?: 'email';
}

/**
 * The factor a step-up 403 asks for, when it names one: `email` for
 * {@link EMAIL_CODE_STEP_UP_REQUIRED_REASON}; `undefined` when any factor of the account will do.
 */
export function stepUpFactorRequiredBy(error: unknown): 'email' | undefined {
  return isHttpError(error) &&
    error.status === 403 &&
    apiErrorReasonOf(error) === EMAIL_CODE_STEP_UP_REQUIRED_REASON
    ? 'email'
    : undefined;
}

/**
 * Whether a step-up refusal of the re-run, after the card checked `verifiedWith`, asks for that
 * same check again — the box would only come back (Round 2 #27). A refusal that names another
 * factor (`email` after a new app's code) is a new ask, not a loop.
 */
function isRefusedAgain(error: unknown, verifiedWith: StepUpFactor | null): boolean {
  if (verifiedWith === null) return false;
  const required = stepUpFactorRequiredBy(error);
  return required === undefined || required === verifiedWith;
}

/**
 * Guard for step-up-gated mutations. Wrap the call: on magnozy-be's step-up 403
 * it opens {@link StepUpDialog} — on the emailed code when the refusal asks for it
 * (`email_code_step_up_required`, C1) — and re-runs the action after verification;
 * any other error goes to `options.onError`. A re-run refused again for the check
 * just made is said in a toast of its own (the caller's error path has no words for
 * it), never the same box again (Round 2 #27). Every caller sits in Settings, whose
 * copy (`settings`) is loaded.
 *
 * **`guard` RETURNS its promise**, settling only when the action does. It used
 * to return `void`, so a caller like `ConfirmDialog` — which does
 * `await onConfirm()` to hold a busy state — resolved instantly: the dialog
 * closed on click and whatever came back (an error, the step-up prompt) landed
 * on a screen the gesture had already left (SET-8).
 *
 * ```tsx
 * const { guard, isGuarding, isSteppingUp, stepUpDialog } = useStepUpGuard();
 * await guard(() => begin.mutateAsync().then(onBegun), { onError: notifyFailed });
 * // …render {stepUpDialog} once at the component root.
 * ```
 */
export function useStepUpGuard() {
  const { t } = useTranslation(SETTINGS_NS);
  const [pending, setPending] = useState<PendingStepUp | null>(null);
  const [isGuarding, setIsGuarding] = useState(false);
  // Synchronous twin of `isGuarding` — a second click in the same frame lands
  // before React has re-rendered the button disabled, and these actions are
  // credential mutations (disable 2FA, revoke a passkey). One gesture, one run.
  const guardingRef = useRef(false);

  const run = useCallback(
    async (
      action: () => Promise<unknown>,
      options: GuardOptions | undefined,
      verifiedWith: StepUpFactor | null,
    ): Promise<void> => {
      if (guardingRef.current) return;
      guardingRef.current = true;
      setIsGuarding(true);
      try {
        await action();
      } catch (error: unknown) {
        if (isStepUpRequiredError(error) && !isRefusedAgain(error, verifiedWith)) {
          // Not a failure — the dialog takes over and re-runs the action.
          setPending({ action, options, factor: stepUpFactorRequiredBy(error) });
          return;
        }
        if (isStepUpRequiredError(error)) {
          // Only a loop reaches here — mutations never toast a step-up refusal — so say it.
          notify.error(t(SETTINGS_KEYS.security.stepUp.refusedAgain), {
            id: 'step-up-refused-again',
          });
          return;
        }
        options?.onError?.(error);
      } finally {
        guardingRef.current = false;
        setIsGuarding(false);
      }
    },
    [t],
  );

  const guard = useCallback(
    (action: () => Promise<unknown>, options?: GuardOptions): Promise<void> =>
      run(action, options, null),
    [run],
  );

  const stepUpDialog = pending ? (
    <StepUpDialog
      open
      onOpenChange={(open) => {
        if (!open) setPending(null);
      }}
      action={pending.options?.stepUpAction}
      requiredFactor={pending.factor}
      onVerified={(factor) => {
        const { action, options } = pending;
        setPending(null);
        void run(action, options, factor);
      }}
    />
  ) : null;

  return {
    guard,
    isGuarding,
    /**
     * The re-authentication DIALOG is open. Distinct from `isGuarding`, which
     * also covers the action itself: "one ceremony at a time" is a reason to
     * block a sibling control, "one row is being removed" is not (SET-24).
     */
    isSteppingUp: pending !== null,
    stepUpDialog,
  };
}
