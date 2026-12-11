import './auth-layout.css';

import type { ReactNode } from 'react';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { BrandLogo } from '@/shared/components/ProductMark/index.ts';
import {
  PublicPrivacyChoices,
  PublicSkipLink,
} from '@/shared/components/PublicFrame/index.ts';
import {
  AuthControls,
  AuthForm,
} from '@/shared/layouts/AuthLayout/AuthLayout.shared.tsx';

interface AuthLayoutProps {
  children: ReactNode;
}

/**
 * The sign-in screen's layout — sign-in, MFA and the OAuth hand-off: one column, the logo and
 * controls, the form, then the footer. The grid lives in `auth-layout.css`, which loads with this
 * lazy chunk.
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div
      data-testid="auth-layout"
      className="auth-layout bg-background text-foreground min-h-dvh"
    >
      <PublicSkipLink />
      <header className="auth-layout-header flex min-h-13 items-center justify-between gap-3 px-(--room-header-pad-x) md:min-h-15">
        <BrandLogo wordmark="always" />
        <div
          className="flex min-w-0 items-center gap-2"
          data-testid="public-frame-controls"
        >
          <AuthControls surface="frame" />
        </div>
      </header>
      <main id="main-content" className="auth-layout-main">
        <div className="auth-layout-block">
          <AuthForm>{children}</AuthForm>
        </div>
      </main>
      <footer className="auth-layout-footer text-muted-foreground flex min-h-13 items-center gap-3 px-(--room-header-pad-x) text-xs md:min-h-15">
        <span className="auth-layout-copyright">
          © {new Date().getFullYear()} {PRODUCT_NAME}
        </span>
        <PublicPrivacyChoices />
      </footer>
    </div>
  );
}
