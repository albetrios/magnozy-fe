import './auth-layout.css';

import { useRouterState } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import {
  PublicPrivacyChoices,
  PublicSkipLink,
} from '@/shared/components/PublicFrame/index.ts';
import {
  AuthControls,
  AuthForm,
} from '@/shared/layouts/AuthLayout/AuthLayout.shared.tsx';

import { AUTH_LAYOUT_TEST_IDS } from './auth-layout.constants.ts';
import { BrandCarousel } from './components/BrandCarousel/index.ts';
import { AuthLogo, BrandPanel } from './components/BrandPanel/index.ts';

/** The one path whose brand panel turns its scenes — two-factor keeps it still (md:two-factor:83). */
const CAROUSEL_AUTOPLAY_PATH = '/login';

interface AuthLayoutProps {
  children: ReactNode;
  /**
   * `sign-in` (default) — the story carousel in the panel, the 410px column.
   * `onboarding` — the screen's own companion (`panel`) in the panel, the wider
   * column and the step `band` under the column's logo.
   */
  variant?: 'sign-in' | 'onboarding';
  /** The onboarding companion drawn in the brand panel (variant `onboarding`). */
  panel?: ReactNode;
  /** "Step 2 of 4 · Connect Instagram" under the column's logo (variant `onboarding`). */
  band?: ReactNode;
}

/** Whether the resolved route is sign-in itself — the only screen whose carousel plays. */
function useCarouselAutoplay(): boolean {
  return useRouterState({
    select: (s) =>
      (s.resolvedLocation?.pathname ?? s.location.pathname) === CAROUSEL_AUTOPLAY_PATH,
  });
}

/**
 * The auth shell — sign-in, two-factor and onboarding (launch D23, KICKOFF §6
 * "Auth shell"; reading/B §3.1): from 900px the dark-plum brand panel on the
 * start side (46%, at most 720px, 16px off the edges, 32px corners) and the
 * form column beside it; below 900px the column alone. The column has the logo
 * (unseen while the panel draws it) and the theme + language controls on top,
 * the screen centred in a 410px column, and "Privacy choices" at the foot.
 *
 * The grid and the panel's drawing live in `auth-layout.css`, which loads with
 * this lazy chunk.
 */
export function AuthLayout({
  children,
  variant = 'sign-in',
  panel,
  band,
}: AuthLayoutProps) {
  const { t } = useTranslation(AUTH_NS);
  const autoplay = useCarouselAutoplay();
  const onboarding = variant === 'onboarding';
  return (
    <div
      data-testid="auth-layout"
      data-variant={variant}
      className="auth-layout text-foreground"
    >
      <PublicSkipLink />
      <BrandPanel
        label={t(onboarding ? AUTH_KEYS.brand.setupLabel : AUTH_KEYS.brand.panelLabel)}
      >
        {onboarding ? panel : <BrandCarousel autoplay={autoplay} />}
      </BrandPanel>
      <main id="main-content" className="auth-layout-main">
        <header className="auth-layout-top">
          <div className="auth-layout-brand">
            <AuthLogo className="auth-layout-logo" />
            {onboarding && band ? (
              <span className="auth-layout-band" data-testid={AUTH_LAYOUT_TEST_IDS.band}>
                {band}
              </span>
            ) : null}
          </div>
          <div
            className="flex min-w-0 items-center gap-2"
            data-testid={AUTH_LAYOUT_TEST_IDS.controls}
          >
            <AuthControls surface="frame" />
          </div>
        </header>
        <div className="auth-layout-body">
          <div className="auth-layout-column">
            <AuthForm>{children}</AuthForm>
          </div>
        </div>
        <footer className="auth-layout-footer text-muted-foreground text-xs">
          <PublicPrivacyChoices />
        </footer>
      </main>
    </div>
  );
}

/**
 * The onboarding layout — the auth shell's second variant: the setup companion
 * in the brand panel and the step band under the logo. Mounted by the
 * onboarding route (L18); it carries no guest-only guard of its own.
 */
export function OnboardingLayout({
  children,
  panel,
  band,
}: {
  children: ReactNode;
  panel: ReactNode;
  band?: ReactNode;
}) {
  return (
    <AuthLayout variant="onboarding" panel={panel} band={band}>
      {children}
    </AuthLayout>
  );
}
