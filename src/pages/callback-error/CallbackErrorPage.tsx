import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { StatusAction, StatusLayout } from '@/shared/components/StatusLayout/index.ts';
import { ThemeModeToggle } from '@/shared/components/ThemeModeToggle/index.ts';
import { ArrowLeft } from '@/shared/icons/index.ts';

import {
  AUTH_KEYS,
  AUTH_NS,
  CALLBACK_ERROR_TEST_IDS,
} from './callback-error.constants.ts';

/**
 * Sign-in failed (sign-in-error.md) — the provider came back cancelled or with
 * an error. The full-bleed status frame with one message and one way out:
 * "Back to sign in".
 */
export function CallbackErrorPage() {
  const { t } = useTranslation(AUTH_NS);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The page IS the error: move focus to its heading so it is announced.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <StatusLayout
      testId="callback-error-page"
      controls={<ThemeModeToggle surface="frame" />}
    >
      <div
        data-testid={CALLBACK_ERROR_TEST_IDS.content}
        className="animate-rise flex w-full max-w-100 flex-col items-center text-center"
      >
        <div
          aria-hidden="true"
          className="bg-tone-blush text-tone-blush-foreground font-heading grid size-15.5 -rotate-6 place-items-center rounded-xl text-3xl font-extrabold"
        >
          !
        </div>
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="font-heading mt-5.5 text-3xl leading-[1.06] font-extrabold tracking-[-0.04em] outline-none"
        >
          {t(AUTH_KEYS.callbackError.title)}
        </h1>
        <p className="text-muted-foreground mt-2.5 text-[0.9375rem] leading-normal">
          {t(AUTH_KEYS.callbackError.body)}
        </p>
        <StatusAction
          asChild
          variant="primary"
          trailingIcon={false}
          className="mt-6 w-full"
          data-testid={CALLBACK_ERROR_TEST_IDS.back}
        >
          <Link to="/login">
            <ArrowLeft aria-hidden="true" className="size-4.25 rtl:-scale-x-100" />
            {t(AUTH_KEYS.callbackError.back)}
          </Link>
        </StatusAction>
      </div>
    </StatusLayout>
  );
}
