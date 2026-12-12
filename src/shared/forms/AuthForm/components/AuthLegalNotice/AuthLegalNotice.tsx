import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { PRODUCT_NAME } from '@/lib/product-identity.ts';
import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';

import { AUTH_FORM_TEST_IDS } from '../../auth-form.constants.ts';

type LegalDoc = 'terms' | 'privacy';

interface LegalSection {
  heading: string;
  body: string;
}

const LINK_CLASS =
  'text-primary hover:text-primary/80 font-semibold underline decoration-[1.5px] underline-offset-3 hover:decoration-2';

/**
 * The line under the email step — "By continuing you agree to our Terms and
 * Privacy policy." — whose two links open the legal text in place: a centred
 * dialog from 640px, a bottom sheet below (D50, ResponsiveDialog), with the
 * "meepzo legal" kicker, the last-updated line and a full-width Done.
 */
export function AuthLegalNotice() {
  const { t } = useTranslation(AUTH_NS);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  const keys = doc ? AUTH_KEYS.auth.legal[doc] : null;
  const sections = keys
    ? (t(keys.sections, {
        returnObjects: true,
        productName: PRODUCT_NAME,
      }) as unknown as LegalSection[])
    : [];

  const link = (target: LegalDoc) => (
    <button
      type="button"
      className={LINK_CLASS}
      onClick={() => setDoc(target)}
      data-testid={AUTH_FORM_TEST_IDS.legalLink(target)}
    />
  );

  return (
    <>
      <p
        className="text-muted-foreground text-center text-[0.8125rem] leading-normal text-pretty"
        data-testid={AUTH_FORM_TEST_IDS.legalLine}
      >
        <Trans
          ns={AUTH_NS}
          i18nKey={AUTH_KEYS.auth.legal.line}
          components={{ 1: link('terms'), 3: link('privacy') }}
        />
      </p>
      <ResponsiveDialog
        open={doc !== null}
        onOpenChange={(open) => {
          if (!open) setDoc(null);
        }}
      >
        <ResponsiveDialogContent
          closeLabel={t(AUTH_KEYS.auth.legal.close)}
          className="max-h-[min(40rem,calc(100dvh-3rem))] max-w-130 rounded-3xl"
          data-testid={AUTH_FORM_TEST_IDS.legalDialog}
        >
          <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[0.08em] uppercase">
            {t(AUTH_KEYS.auth.legal.kicker, { productName: PRODUCT_NAME.toLowerCase() })}
          </p>
          <ResponsiveDialogTitle className="font-heading text-2xl font-extrabold tracking-[-0.03em]">
            {keys ? t(keys.title) : null}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription>
            {t(AUTH_KEYS.auth.legal.updated)}
          </ResponsiveDialogDescription>
          <ResponsiveDialogBody className="flex flex-col gap-3 overflow-y-auto text-sm leading-relaxed">
            {sections.map((section) => (
              <p key={section.heading}>
                <strong className="text-foreground font-bold">{section.heading}</strong>{' '}
                <span className="text-muted-foreground">{section.body}</span>
              </p>
            ))}
          </ResponsiveDialogBody>
          <ResponsiveDialogFooter>
            <Button
              type="button"
              className="min-h-12 w-full rounded-lg font-bold"
              onClick={() => setDoc(null)}
              data-testid={AUTH_FORM_TEST_IDS.legalDone}
            >
              {t(AUTH_KEYS.auth.legal.done)}
            </Button>
          </ResponsiveDialogFooter>
        </ResponsiveDialogContent>
      </ResponsiveDialog>
    </>
  );
}
