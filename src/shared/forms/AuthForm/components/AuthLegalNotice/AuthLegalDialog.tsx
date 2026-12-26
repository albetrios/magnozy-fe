import { useContext } from 'react';
import { useTranslation } from 'react-i18next';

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
import { AuthLegalContext } from './auth-legal-context.ts';

interface LegalSection {
  heading: string;
  body: string;
}

/**
 * The legal text itself: a centred dialog from 640px, a bottom sheet below (D50,
 * ResponsiveDialog), with the "magnozy legal" kicker, the last-updated line and a full-width
 * Done. A chunk of its own, reached through `loadAuthLegalDialog` only: the dialog and drawer
 * code under it is ~22 kB gzipped that most sign-ins never open.
 */
export function AuthLegalDialog() {
  const { t } = useTranslation(AUTH_NS);
  const { doc, onClose } = useContext(AuthLegalContext);
  const keys = doc ? AUTH_KEYS.auth.legal[doc] : null;
  const sections = keys
    ? (t(keys.sections, {
        returnObjects: true,
        productName: PRODUCT_NAME,
      }) as unknown as LegalSection[])
    : [];

  return (
    <ResponsiveDialog
      open={doc !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ResponsiveDialogContent
        closeLabel={t(AUTH_KEYS.auth.legal.close)}
        className="max-h-[min(40rem,calc(100dvh-3rem))] max-w-130 rounded-3xl"
        // H:3140 `[data-fw-legal]`: a plain 42% plum tint, no blur — lighter than a confirm's scrim.
        overlayClassName="bg-overlay/42 backdrop-blur-none"
        data-testid={AUTH_FORM_TEST_IDS.legalDialog}
      >
        {/* The kicker sits outside the sheet's padded header, so it takes the same 20px inset
            there (H:3140); the dialog frame pads its own content. */}
        <p className="text-muted-foreground font-mono text-[0.6875rem] tracking-[0.08em] uppercase in-data-[frame=sheet]:px-5">
          {t(AUTH_KEYS.auth.legal.kicker, { productName: PRODUCT_NAME.toLowerCase() })}
        </p>
        <ResponsiveDialogTitle className="font-heading text-xl leading-[1.15] font-extrabold tracking-[-0.03em] in-data-[frame=sheet]:text-[1.375rem]">
          {keys ? t(keys.title) : null}
        </ResponsiveDialogTitle>
        {/* H:3142: the last-updated line in the mono face, 11.5px, muted. */}
        <ResponsiveDialogDescription className="font-mono text-[0.71875rem]">
          {t(AUTH_KEYS.auth.legal.updated)}
        </ResponsiveDialogDescription>
        <ResponsiveDialogBody className="mt-3 flex flex-col gap-3 overflow-y-auto text-[0.90625rem] leading-[1.55]">
          {sections.map((section) => (
            <p key={section.heading}>
              <strong className="text-foreground font-bold">{section.heading}</strong>{' '}
              <span>{section.body}</span>
            </p>
          ))}
        </ResponsiveDialogBody>
        <ResponsiveDialogFooter className="border-t-0">
          <Button
            type="button"
            className="min-h-12 w-full rounded-lg font-bold"
            onClick={onClose}
            data-testid={AUTH_FORM_TEST_IDS.legalDone}
          >
            {t(AUTH_KEYS.auth.legal.done)}
          </Button>
        </ResponsiveDialogFooter>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
