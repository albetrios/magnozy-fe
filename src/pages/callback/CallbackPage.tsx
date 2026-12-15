import { useNavigate, useParams } from '@tanstack/react-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { organizationAutomations } from '@/lib/routes/builders.ts';
import { ANALYTICS_EVENTS } from '@/shared/analytics/analytics.constants.ts';
import { captureAnalyticsEvent } from '@/shared/analytics/capture.ts';
import { MfaRequiredError } from '@/shared/api/auth-api.ts';
import { AUTH_KEYS } from '@/shared/auth/auth-shell.constants.ts';
import { skipAutoGoogleSignIn } from '@/shared/auth/auto-google-sign-in.ts';
import { stashMfaHandoff } from '@/shared/auth/mfa-handoff.ts';
import {
  completeOAuthSignIn,
  type OAuthCallbackOutcome,
  readOAuthCallbackParams,
  takeOAuthCallbackSignIn,
} from '@/shared/auth/oauth-callback-sign-in.ts';
import { popReturnTo } from '@/shared/auth/redirect-safety.ts';
import { silentRefresh } from '@/shared/auth/service.ts';
import { hasSessionHint } from '@/shared/auth/session-lifetime.ts';
import {
  isOtherBrowserGrant,
  takeConnectReturn,
} from '@/shared/channel-connect/connect-return.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/index.ts';
import { settingsHash } from '@/shared/components/SettingsModal/settings-hash-grammar.ts';
import { StatusLayout } from '@/shared/components/StatusLayout/index.ts';
import { Spinner } from '@/shared/components/ui/spinner.tsx';
import { UnauthorizedError } from '@/shared/errors/AppError.ts';
import { notify } from '@/shared/notify/index.ts';
import { useOrganizationStore } from '@/shared/store/useOrganizationStore/index.ts';

import { AUTH_NS, CALLBACK_KEYS, CALLBACK_TEST_IDS } from './callback.constants.ts';

/** Meta's return for Connect Instagram, not a sign-in provider (R20). */
const META_PROVIDER = 'meta';

/** A provider slug as people write it (`google` → Google). */
function providerLabel(provider: string): string {
  return provider.charAt(0).toUpperCase() + provider.slice(1);
}
import { callbackFailureReason, hasProviderAnswer } from './callback-failure-reason.ts';
import { OtherBrowserConnect } from './components/OtherBrowserConnect/index.ts';

/**
 * The no-code fallback: restore a session this browser may still hold.
 *
 * With no session hint the browser has never signed in, or has signed out, so
 * there is nothing on the server to restore — the refresh could only answer 401,
 * which the browser logs as a console error on every direct visit and every
 * provider denial. It fails the way that 401 would, without the round trip: the
 * call `startAuthBootstrap` makes. The hint never authorizes — when it is present
 * the refresh still decides.
 *
 * @throws {UnauthorizedError} with no session hint; whatever `silentRefresh()`
 *   throws otherwise.
 */
async function restoreExistingSession(): Promise<void> {
  if (!hasSessionHint()) {
    throw new UnauthorizedError(AUTH_KEYS.auth.errors.oauthFailed);
  }
  await silentRefresh();
}

/**
 * Meta's Connect answer (D7): forwarded to where this tab's connect sheet stashed it — or,
 * when this browser never started a connect, the "Instagram said yes" card instead.
 */
function forwardMetaAnswer(
  search: string,
  to: { go: (href: string) => void; showOtherBrowser: () => void },
): void {
  if (isOtherBrowserGrant(search)) to.showOtherBrowser();
  else to.go(takeConnectReturn(search));
}

/**
 * Provider-specific OAuth landing page (`/callback/$provider`, e.g.
 * `/callback/google`). Each provider registers its own URL, so the path itself
 * names the provider that is returning — the route guard has already validated
 * the slug. The page forwards `code`+`state` to magnozy-be's callback route, which
 * consumes the CSRF state, exchanges the code, and sets the refresh-session
 * cookie on that XHR response. Without `code`+`state` (direct visit, provider
 * denial) it falls back to `silentRefresh()` so an already-signed-in visitor
 * still lands in the app — when this browser has signed in at all (the session
 * hint); otherwise it goes straight back to `/login` without asking the server. A failed
 * provider answer lands on `/auth/callback-error`.
 */
export function CallbackPage() {
  const navigate = useNavigate();
  const { t } = useTranslation(AUTH_NS);
  const { provider: rawProvider } = useParams({ strict: false });
  const started = useRef(false);
  const [otherBrowser, setOtherBrowser] = useState(false);
  /**
   * Whether this page is still the one on screen. Deliberately re-armed at the
   * TOP of every effect run, before the `started` bail: StrictMode's
   * mount → cleanup → mount would otherwise leave it false from the first run's
   * cleanup while the second run bails early, and the exchange already in
   * flight would resolve into a page that thinks it is gone.
   */
  const aliveRef = useRef(true);

  useEffect(() => {
    aliveRef.current = true;

    if (!started.current) {
      started.current = true;
      void runCallback();
    }

    async function runCallback() {
      /**
       * `/callback/meta` is not a sign-in: it is Meta's answer to Connect Instagram (D7). The
       * connect sheet stashed where that answer belongs; forward `code` / `state` / `error` there
       * and let the sheet (or Settings › Connected accounts) finish the grant.
       */
      if (rawProvider === META_PROVIDER) {
        forwardMetaAnswer(window.location.search, {
          go: (href) => void navigate({ href, replace: true }),
          showOtherBrowser: () => setOtherBrowser(true),
        });
        return;
      }

      const { code, state, provider } = readOAuthCallbackParams(rawProvider);

      const finishSignIn = () => {
        // The user may have left while the exchange was in flight (a back
        // gesture is enough). The session is established either way — that part
        // is not ours to undo — but yanking them off the page they just opened,
        // and logging a completion for a screen nobody is looking at, is (CB-2).
        if (!aliveRef.current) return;
        captureAnalyticsEvent(ANALYTICS_EVENTS.authOauthCompleted);
        captureAnalyticsEvent(ANALYTICS_EVENTS.sessionStarted, { method: 'oauth' });
        const returnTo = popReturnTo();
        void navigate({ to: returnTo ?? '/', replace: true });
      };
      /**
       * A provider linked from Settings › Security (link mode, D-row L40): no new
       * session, so back to the Security section with a confirmation.
       */
      const finishLink = (linkedProvider: string) => {
        if (!aliveRef.current) return;
        popReturnTo();
        notify.success(
          t(AUTH_KEYS.callback.linked, { provider: providerLabel(linkedProvider) }),
        );
        // Straight to a page that keeps the hash: the `/` resolver redirects and would drop it.
        const slug = useOrganizationStore.getState().organizationSlug;
        const hash = settingsHash('account', 'security');
        void navigate(
          slug
            ? { ...organizationAutomations(slug), hash, replace: true }
            : { to: '/workspaces', hash, replace: true },
        );
      };
      /**
       * The ONLY exit for a failed sign-in, so it is the one place that has to
       * say so (CB-1: a bare redirect once left the user on a plain login form
       * with no hint that Google/Apple had failed, and nothing in the funnel).
       * A provider answer that failed lands on `/auth/callback-error` (L15),
       * which explains it in full and offers the way back — no toast on top. A
       * bare visit with nothing to restore is not a failure the visitor caused:
       * it goes straight to `/login`.
       */
      const failToLogin = (error: unknown) => {
        if (!aliveRef.current) return;
        skipAutoGoogleSignIn();
        if (!hasProviderAnswer()) {
          void navigate({ to: '/login', replace: true });
          return;
        }
        captureAnalyticsEvent(ANALYTICS_EVENTS.authOauthFailed, {
          provider: provider ?? 'unknown',
        });
        void navigate({
          to: '/auth/callback-error',
          search: { reason: callbackFailureReason(error) },
          replace: true,
        });
      };

      if (code && state && provider) {
        let outcome: OAuthCallbackOutcome;
        try {
          // Usually already under way: main.tsx starts the exchange at boot, beside the
          // app's own download (`oauth-callback-sign-in.ts`). The code is single-use, so
          // the page exchanges it only when the boot did not.
          outcome = await (takeOAuthCallbackSignIn(provider, state) ??
            completeOAuthSignIn(provider, { code, state }));
        } catch (error) {
          if (error instanceof MfaRequiredError) {
            // Stash regardless — the hand-off token is worth keeping even if we
            // no longer own the screen — but only navigate if we still do.
            stashMfaHandoff(error.mfaSessionToken, popReturnTo() ?? '/');
            if (!aliveRef.current) return;
            void navigate({ to: '/login/two-factor', replace: true });
            return;
          }
          failToLogin(error);
          return;
        }
        if (outcome === 'linked') {
          finishLink(provider);
          return;
        }
        finishSignIn();
        return;
      }

      try {
        await restoreExistingSession();
      } catch (error) {
        failToLogin(error);
        return;
      }
      finishSignIn();
    }

    return () => {
      aliveRef.current = false;
    };
  }, [navigate, rawProvider, t]);

  // sign-in.md "Provider return": a spinner, "Signing you in…" and its line, on the
  // public status canvas (page colour + mint and blush glows, like every other public
  // screen). Meta's Connect return is not a sign-in: the spinner alone.
  const signingIn = rawProvider !== META_PROVIDER;
  if (otherBrowser) {
    return (
      <StatusLayout controls={<PublicThemeToggle />}>
        <OtherBrowserConnect />
      </StatusLayout>
    );
  }
  return (
    <StatusLayout controls={<PublicThemeToggle />}>
      <div
        data-testid={CALLBACK_TEST_IDS.page}
        className="flex w-full max-w-[25.625rem] flex-col items-center text-center"
      >
        <output
          className="flex flex-col items-center"
          aria-label={signingIn ? t(CALLBACK_KEYS.signingTitle) : undefined}
          data-testid={CALLBACK_TEST_IDS.signing}
        >
          <Spinner aria-hidden="true" className="text-primary size-11.5" />
          {signingIn ? (
            <>
              <h1 className="font-heading mt-5 text-2xl leading-tight font-extrabold tracking-[-0.04em]">
                {t(CALLBACK_KEYS.signingTitle)}
              </h1>
              <p className="text-muted-foreground mt-2 text-sm">
                {t(CALLBACK_KEYS.signingBody)}
              </p>
            </>
          ) : null}
        </output>
      </div>
    </StatusLayout>
  );
}
