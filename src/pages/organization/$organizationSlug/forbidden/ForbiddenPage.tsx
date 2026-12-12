import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { CaptchaSlot } from '@/shared/auth/captcha/CaptchaSlot.tsx';
import { logout } from '@/shared/auth/service.ts';
import {
  StatusAction,
  StatusHomeAction,
  StatusLayout,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { ThemeModeToggle } from '@/shared/components/ThemeModeToggle/index.ts';

/**
 * The 403 (no-access.md) — the full-bleed status layout in the no-access mood:
 * "let me in", "You don't have access", then "Sign out" and "Back to automations".
 */
export function ForbiddenPage() {
  const { t } = useTranslation(ERRORS_NS);
  const [signingOut, setSigningOut] = useState(false);
  // `logout()` is single-flight underneath, but the button still owes the user
  // an answer: without this it looks inert on a slow revoke and invites the
  // second click (agent-os/rules/fe-resilient-interactions.mdc section 1).
  const signOutRef = useRef(false);

  const handleSignOut = () => {
    if (signOutRef.current) return;
    signOutRef.current = true;
    setSigningOut(true);
    void logout().finally(() => {
      signOutRef.current = false;
      setSigningOut(false);
    });
  };

  return (
    <StatusLayout testId="forbidden-page" controls={<ThemeModeToggle surface="frame" />}>
      <div className="flex w-full flex-col items-center">
        <StatusMood
          mood="noAccess"
          testId="status-noAccess"
          // Two escapes so this page is never a dead-end: home for the common
          // case, and a guaranteed "Sign out" for when the resolved home would
          // loop straight back here.
          actions={
            <>
              <StatusAction
                variant="secondary"
                onClick={handleSignOut}
                disabled={signingOut}
                aria-busy={signingOut}
                data-testid="forbidden-sign-out"
              >
                {t(signingOut ? ERRORS_KEYS.route.signingOut : ERRORS_KEYS.route.signOut)}
              </StatusAction>
              <StatusHomeAction testId="status-primary" />
            </>
          }
        />
        {/* An escalated background Turnstile challenge renders here, below the actions. */}
        <CaptchaSlot testId="forbidden-captcha-slot" />
      </div>
    </StatusLayout>
  );
}
