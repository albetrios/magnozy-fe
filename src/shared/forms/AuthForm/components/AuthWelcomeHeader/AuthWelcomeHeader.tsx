import { Trans, useTranslation } from 'react-i18next';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { cn } from '@/lib/utils.ts';
import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import { Mail } from '@/shared/icons/index.ts';

type AuthWelcomeHeaderProps = {
  className?: string;
  /** `emailVerify` — focused copy after the user commits to email OTP. */
  variant?: 'welcome' | 'emailVerify';
  /** Shown under the verify heading — the address the code was sent to. */
  email?: string;
};

/** The sign-in screens' display heading: Bricolage 800, −.04em, line-height 1.05. */
const TITLE_CLASS =
  'font-heading leading-[1.05] font-extrabold tracking-[-0.04em] text-balance';

/**
 * Welcome copy for the unified auth entry (sign-in.md): "Welcome to magnozy" at
 * clamp(30px, 4vw, 40px) over a 15px muted line. The code step leads with the
 * lavender mail tile (58px, −6°) and "Check your email" at clamp(30px, 4.6vw, 38px).
 */
export function AuthWelcomeHeader({
  className,
  variant = 'welcome',
  email,
}: AuthWelcomeHeaderProps) {
  const { t } = useTranslation(AUTH_NS);

  if (variant === 'emailVerify') {
    return (
      <header className={cn('flex flex-col', className)}>
        <span
          aria-hidden="true"
          className="bg-tone-lavender text-tone-lavender-foreground grid size-14.5 -rotate-6 place-items-center rounded-xl"
        >
          <Mail className="size-7" />
        </span>
        <h1 className={cn(TITLE_CLASS, 'mt-5 text-[clamp(1.875rem,4.6vw,2.375rem)]')}>
          {t(AUTH_KEYS.auth.verify.heading)}
        </h1>
        {email ? (
          <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal text-pretty">
            <Trans
              ns={AUTH_NS}
              i18nKey={AUTH_KEYS.auth.email.codeSentTo}
              values={{ email }}
              components={{
                1: (
                  <strong dir="ltr" className="text-foreground font-bold wrap-anywhere" />
                ),
              }}
            />
          </p>
        ) : null}
      </header>
    );
  }

  return (
    <header className={cn('flex flex-col', className)}>
      <h1 className={cn(TITLE_CLASS, 'text-[clamp(1.875rem,4vw,2.5rem)]')}>
        {t(AUTH_KEYS.auth.heading, { productName: PRODUCT_NAME })}
      </h1>
      <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal text-pretty">
        {t(AUTH_KEYS.auth.subheading)}
      </p>
    </header>
  );
}
