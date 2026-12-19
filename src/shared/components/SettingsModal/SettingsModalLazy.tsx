import { Outlet, useNavigate, useRouter, useRouterState } from '@tanstack/react-router';
import { useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { holdAppSplash } from '@/lib/app-splash.ts';
import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { ensureNamespace } from '@/lib/i18n/load-namespace.ts';
import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';
import { onceAsync } from '@/lib/lazy-module.ts';
import {
  LazyOverlay,
  LazyOverlaySkeleton,
} from '@/shared/components/LazyOverlay/index.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';
import { useLocaleStore } from '@/shared/store/useLocaleStore/index.ts';

import { isSettingsHash } from './settings-hash-grammar.ts';
import { isSettingsPathAllowed } from './settings-route-policy.ts';

const loadSettingsSurface = onceAsync(async () => {
  const locale = useLocaleStore.getState().locale;
  const [, , , , module, settingsReturn] = await Promise.all([
    ensureNamespace(locale, I18N_NAMESPACES.auth),
    ensureNamespace(locale, I18N_NAMESPACES.settings),
    // Account › Privacy draws the cookie card's category rows, whose copy is `consent`.
    ensureNamespace(locale, I18N_NAMESPACES.consent),
    // The drawer chrome its child drawers read ("Back", "Saving…") is `app`
    // copy, which otherwise loads only with the org shell — and Settings also
    // opens over the organization picker.
    ensureNamespace(locale, I18N_NAMESPACES.app),
    import('./SettingsModal.tsx'),
    // The modal's own Back record (Round 2 #5), which the modal imports too: one chunk, off
    // the first paint.
    import('./settings-return.ts'),
  ]);
  return {
    default: module.SettingsModal,
    trackSettingsReturn: settingsReturn.trackSettingsReturn,
  };
});

/** Load settings with the authenticated outlet, before its controls become interactive. */
export function SettingsModalLazy() {
  const { t } = useTranslation(ERRORS_NS);
  const hash = useRouterState({ select: (s) => s.location.hash });
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const router = useRouter();
  const navigate = useNavigate();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isAuthLoading = useAuthStore((s) => s.isLoading);
  const hasSettingsHash = isSettingsHash(hash);
  const pathAllowed = isSettingsPathAllowed(pathname);
  const enabled = pathAllowed && !isAuthLoading && isAuthenticated;

  useLayoutEffect(() => {
    if (!enabled) return;
    // Warm alongside route chunks while the bounded startup splash is still up.
    // The outlet is never inside this optional feature's loading/error boundary.
    const release = holdAppSplash();
    void loadSettingsSurface().then(
      (surface) => {
        // From here on every entry this tab shows is recorded, so closing Settings knows
        // whether Back stays on its page (`settings-return.ts`, Round 2 #5).
        surface.trackSettingsReturn(router.history);
        release();
      },
      (error: unknown) => {
        reportError(error, { scope: 'settings-preload' });
        release();
      },
    );
    return release;
  }, [enabled, router]);

  useLayoutEffect(() => {
    if (!hasSettingsHash) return;
    if (!pathAllowed) {
      void navigate({ to: '.', hash: '', search: (prev) => prev, replace: true });
      return;
    }
    if (!(isAuthLoading || isAuthenticated)) {
      void navigate({ to: '.', hash: '', search: (prev) => prev, replace: true });
    }
  }, [hasSettingsHash, pathAllowed, isAuthLoading, isAuthenticated, navigate]);

  return (
    <>
      <Outlet />
      {enabled && hasSettingsHash ? (
        <LazyOverlay
          load={loadSettingsSurface}
          title={t(ERRORS_KEYS.widget.settings)}
          testId="settings-modal-load-error"
          onDismiss={() =>
            void navigate({ to: '.', hash: '', search: (prev) => prev, replace: true })
          }
          pending={
            // The settings sheet's own frame (`SettingsModal`: wide, 88dvh, top radius 28; the
            // whole screen at ≤767px), so the real sheet takes it over without a jump.
            <LazyOverlaySkeleton
              sheet
              className="animate-sheet-slide h-[88dvh] max-w-[65rem] rounded-none rounded-t-3xl border-0 p-6 max-[56.25rem]:h-dvh max-[56.25rem]:max-w-none max-md:rounded-none"
            >
              <h2 className="text-lg font-semibold">{t(ERRORS_KEYS.widget.settings)}</h2>
            </LazyOverlaySkeleton>
          }
        />
      ) : null}
    </>
  );
}
