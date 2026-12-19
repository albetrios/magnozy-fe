import { useNavigate } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { logout } from '@/shared/auth/service.ts';
import {
  SETTINGS_KEYS,
  SETTINGS_NS,
} from '@/shared/components/SettingsModal/settings.constants.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import {
  StatusAction,
  StatusHomeAction,
  StatusMood,
} from '@/shared/components/StatusLayout/index.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';
import { useMfaStatus } from '@/shared/hooks/useMfa/index.ts';

/**
 * The route's answer to magnozy-be's 403 `mfa_required` (contract C4, Round 2 #28): the workspace's
 * owner requires two-factor authentication and this session has not proved it. Before this the
 * refusal fell through to "Something went wrong" and its Reload, which only asked again — a dead
 * end for a person with no 2FA, who now signs in without a 2FA step.
 *
 * @remarks
 * - **No 2FA yet** — "Set up two-factor authentication" opens Settings → Security over this page.
 *   Confirming the new app proves 2FA on this session (magnozy-be marks it), so the moment the 2FA
 *   read turns from off to on, `onRetry` runs the route again and the switch lands in the workspace.
 * - **2FA on, this sign-in skipped it** (a trusted device, before the rule) — nothing in Settings
 *   proves it, so "Sign in again" ends the session; the next sign-in asks for the code.
 * - Until the 2FA read answers (or when it fails) the set-up path shows: it is the common case and
 *   never strands anyone, since Settings → Security says what is on.
 * - The no-access mood (it is a 403, "let me in") in this screen's own words, which live in the
 *   `settings` namespace: `loadTwoFactorRequiredScreen` loads it with this chunk, off the first
 *   paint.
 */
export function TwoFactorRequiredStatus({ onRetry }: Readonly<{ onRetry: () => void }>) {
  const { t } = useTranslation(SETTINGS_NS);
  const { t: tErrors } = useTranslation(ERRORS_NS);
  const keys = SETTINGS_KEYS.security.teamTwoFactor;
  const navigate = useNavigate();
  const enabled = useMfaStatus().data;
  const hasTwoFactor = enabled === true;
  /** The 2FA read said off on this screen, so a later "on" is the set-up just finished. */
  const sawOff = useRef(false);
  const [signingOut, setSigningOut] = useState(false);
  // `logout()` is single-flight underneath; the ref only stops a double press from
  // flipping the busy label twice (agent-os/rules/fe-resilient-interactions.mdc section 1).
  const signOutRef = useRef(false);

  useEffect(() => {
    if (enabled === false) {
      sawOff.current = true;
    } else if (enabled === true && sawOff.current) {
      sawOff.current = false;
      onRetry();
    }
  }, [enabled, onRetry]);

  const openSecurity = () => {
    // The page keeps its search: closing Settings comes back to exactly where it opened.
    void navigate({
      to: '.',
      hash: settingsHash('account', 'security'),
      search: (prev) => prev,
    });
  };

  const signInAgain = () => {
    if (signOutRef.current) return;
    signOutRef.current = true;
    setSigningOut(true);
    void logout()
      // `logout()` clears local state in a `finally`, so this is where even that threw:
      // report it; the button comes back for another try.
      .catch((error: unknown) =>
        reportError(error, { scope: 'route-error.two-factor-sign-out' }),
      )
      .finally(() => {
        signOutRef.current = false;
        setSigningOut(false);
      });
  };

  return (
    <StatusMood
      mood="noAccess"
      testId="route-error-two-factor"
      copy={{
        ask: t(keys.ask),
        title: t(keys.title),
        body: t(hasTwoFactor ? keys.bodyEnabled : keys.body),
      }}
      actions={
        <>
          <StatusHomeAction variant="secondary" testId="route-error-home" />
          {hasTwoFactor ? (
            <StatusAction
              onClick={signInAgain}
              disabled={signingOut}
              aria-busy={signingOut}
              data-testid="route-error-two-factor-sign-in"
            >
              {signingOut ? tErrors(ERRORS_KEYS.route.signingOut) : t(keys.signInAgain)}
            </StatusAction>
          ) : (
            <StatusAction
              onClick={openSecurity}
              data-testid="route-error-two-factor-set-up"
            >
              {t(keys.setUp)}
            </StatusAction>
          )}
        </>
      }
    />
  );
}
