import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { cn } from '@/lib/utils.ts';
import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import { InstagramGlyph, Zap } from '@/shared/icons/index.ts';

import { AUTH_LAYOUT_TEST_IDS } from '../../auth-layout.constants.ts';
import type { BrandTone } from '../BrandCarousel/brand-carousel-model.ts';

/**
 * The auth shell's logo (H:3160): the 34px lilac → blush tile tipped −5° with
 * the zap, and the wordmark in the display face. Named once (`role="img"`).
 */
export function AuthLogo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label={PRODUCT_NAME}
      className={cn('auth-logo', className)}
      data-testid={AUTH_LAYOUT_TEST_IDS.logo}
    >
      <span aria-hidden="true" className="auth-logo-tile">
        <Zap className="size-4.5" />
      </span>
      <span aria-hidden="true" className="auth-logo-word" dir="ltr">
        {PRODUCT_NAME.toLowerCase()}
      </span>
    </span>
  );
}

/** The panel's headline (`h2`); `small` is the onboarding companion's size. */
export function BrandHeadline({
  children,
  size = 'large',
}: {
  children: ReactNode;
  size?: 'large' | 'small';
}) {
  return (
    <h2 className="auth-brand-headline" data-size={size}>
      {children}
    </h2>
  );
}

/** A highlighted word in a headline: a pastel marker behind ink text. */
export function BrandMark({ tone, children }: { tone: BrandTone; children: ReactNode }) {
  return (
    <span className="auth-brand-mark" data-tone={tone}>
      {children}
    </span>
  );
}

/** A translucent card on the panel, with its mono heading (onboarding companion). */
export function BrandCard({
  heading,
  children,
}: {
  heading: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="auth-brand-card">
      <div className="auth-brand-card-heading">{heading}</div>
      {children}
    </div>
  );
}

/**
 * The brand panel (`aside`, ≥ 900px only): the backdrop, the logo, the body the
 * screen gives it — the sign-in story or the onboarding companion — and the
 * trust line. Always the dark plum, in both modes.
 */
export function BrandPanel({
  label,
  children,
}: {
  /** The aside's name: "What meepzo does" / "Setup progress". */
  label: string;
  children: ReactNode;
}) {
  const { t } = useTranslation(AUTH_NS);
  return (
    <aside
      aria-label={label}
      className="auth-brand-panel"
      data-testid={AUTH_LAYOUT_TEST_IDS.brandPanel}
    >
      <div aria-hidden="true" className="auth-brand-backdrop" />
      <div className="relative">
        <AuthLogo />
      </div>
      {children}
      <div className="auth-brand-trust">
        <span aria-hidden="true" className="auth-brand-glyph">
          <InstagramGlyph />
        </span>
        <span>{t(AUTH_KEYS.brand.trust)}</span>
      </div>
    </aside>
  );
}
