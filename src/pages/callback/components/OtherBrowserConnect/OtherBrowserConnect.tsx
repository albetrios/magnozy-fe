import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import {
  CONNECT_KEYS,
  CONNECT_NS,
} from '@/shared/channel-connect/channel-connect.constants.ts';
import { CONNECT_CTA_CLASS } from '@/shared/channel-connect/connect-styles.ts';
import { Check } from '@/shared/icons/index.ts';

import { CALLBACK_TEST_IDS } from '../../callback.constants.ts';

/**
 * Meta said yes, but this browser never started a connect (connect-instagram.md:96, the
 * prototype's "other" stage): the user finished Meta's steps in another browser or app.
 * One card — the green check, what happened, "Open meepzo" — with nothing to choose here.
 *
 * REPLACE_WITH_API: saving the grant without a meepzo session is backend B54; until it ships,
 * the accounts are chosen by starting Connect Instagram again where the user is signed in.
 */
export function OtherBrowserConnect() {
  const { t } = useTranslation(CONNECT_NS);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // The page replaced a spinner: move focus to its heading so the news is announced.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <div
      data-testid={CALLBACK_TEST_IDS.otherBrowser}
      data-slot="card"
      className="bg-card animate-rise w-full max-w-110 rounded-3xl border px-6 pt-7 pb-6 text-center shadow-(--elevation-dialog)"
    >
      <span
        aria-hidden="true"
        data-slot="pill"
        className="bg-success-tint text-success-strong inline-flex size-14 items-center justify-center rounded-full"
      >
        <Check className="size-5 [--icon-stroke:2]" />
      </span>
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="font-heading mt-3.5 text-[1.6875rem] leading-[1.1] font-extrabold tracking-[-0.035em] text-balance outline-none"
      >
        {t(CONNECT_KEYS.otherBrowser.title)}
      </h1>
      <p className="text-muted-foreground mt-2.5 text-[0.90625rem] leading-normal">
        {t(CONNECT_KEYS.otherBrowser.body)}
      </p>
      <div className="mt-5 flex justify-center">
        <Link
          to="/"
          replace
          className={CONNECT_CTA_CLASS}
          data-testid={CALLBACK_TEST_IDS.otherBrowserOpen}
        >
          {t(CONNECT_KEYS.otherBrowser.open)}
        </Link>
      </div>
      <p className="text-muted-foreground mt-3.5 text-[0.78125rem]">
        {t(CONNECT_KEYS.otherBrowser.note)}
      </p>
    </div>
  );
}
