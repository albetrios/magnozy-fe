import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { authApi } from '@/shared/api/auth-api.ts';
import { CaptchaSlot } from '@/shared/auth/captcha/CaptchaSlot.tsx';
import { useTurnstileReady } from '@/shared/auth/captcha/useTurnstileReady/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useMeContext } from '@/shared/hooks/useMeContext/index.ts';
import { Mail } from '@/shared/icons/index.ts';
import { NoticePill } from '@/shared/layouts/AppLayout/components/NoticePill/index.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { notify } from '@/shared/notify/index.ts';

/**
 * App-shell notice shown when the signed-in user's email is not yet verified.
 * Sends a fresh sign-in code via `POST /auth/email/send-code` (public, same flow as `/login`).
 * Renders nothing once verified — or while the session context is still loading.
 *
 * The shell's night notice card (`NoticePill`, H:8090): the lilac mail tile,
 * "Confirm {email}", the line about alerts, "Resend" and the "Dismiss notice" ×.
 */
export function EmailVerificationBanner({ index = 0 }: { index?: number }) {
  const { t } = useTranslation(LAYOUT_NS);
  // Rendering nothing on a failed me/context hides the prompt from exactly the
  // users who need it, and looks identical to "already verified" (X-1). The
  // failure now arrives as a toast with a Retry; the banner keeps its own shape
  // rather than becoming an error strip that pushes the page down.
  const { data } = useMeContext({ notifyOnError: true });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  // "Dismiss notice" hides it until the next visit (H:8090, `dismiss: true`).
  const [dismissed, setDismissed] = useState(false);
  // `sending` is React state: two clicks in the same frame both read the stale
  // value and both send a code. This flips synchronously inside the handler
  // (agent-os/rules/fe-resilient-interactions.mdc section 1).
  const sendingRef = useRef(false);
  const turnstileReady = useTurnstileReady();

  if (!data || data.user.isEmailVerified || dismissed) return null;

  const keys = LAYOUT_KEYS.app.emailVerify;
  const email = data.user.email;

  function resendButtonLabel(): string {
    if (sent) return t(keys.sent);
    if (sending) return t(keys.sending);
    return t(keys.resend);
  }

  const resend = async () => {
    if (!email) return;
    if (sendingRef.current || sent) return;
    sendingRef.current = true;
    setSending(true);
    try {
      await authApi.emailVerificationCodeSend(email);
      setSent(true);
      notify.success(t(keys.notifySuccess));
    } catch (err) {
      notify.error(mapFrontendError(err));
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  };

  return (
    <div className="flex w-full max-w-160 flex-col items-center gap-2">
      <NoticePill
        icon={Mail}
        tone="lavender"
        index={index}
        testId="email-verify-banner"
        title={email ? t(keys.title, { email }) : t(keys.titleNoEmail)}
        sub={t(keys.message)}
        dismiss={{
          label: t(keys.dismiss),
          onDismiss: () => setDismissed(true),
          testId: 'email-verify-dismiss',
        }}
        action={
          <Button
            size="sm"
            data-slot="pill"
            className="h-9.5 flex-none rounded-full px-4 font-bold"
            disabled={sending || sent || !turnstileReady}
            isLoading={sending || !turnstileReady}
            onClick={resend}
            data-testid="email-verify-resend"
          >
            {resendButtonLabel()}
          </Button>
        }
      />
      {/* Resend is captcha-gated: an escalated Turnstile challenge sits under
          the notice, never inside it. */}
      <CaptchaSlot testId="email-verify-captcha-slot" />
    </div>
  );
}
