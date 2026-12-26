import { useMemo, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';

import { AUTH_KEYS, AUTH_NS } from '@/shared/auth/auth-shell.constants.ts';
import {
  LazyOverlay,
  LazyOverlaySkeleton,
} from '@/shared/components/LazyOverlay/index.ts';

import { AUTH_FORM_TEST_IDS } from '../../auth-form.constants.ts';
import { AuthLegalContext, type LegalDoc } from './auth-legal-context.ts';
import { loadAuthLegalDialog } from './auth-legal-dialog-loader.ts';

const LINK_CLASS =
  'text-primary hover:text-primary/80 font-semibold underline decoration-[1.5px] underline-offset-3 hover:decoration-2';

/** Fetch the dialog as a link is pointed at or focused; a failure is told by the press. */
function warmLegalDialog(): void {
  loadAuthLegalDialog().catch(() => undefined);
}

/**
 * The line under the email step — "By continuing you agree to our Terms and
 * Privacy policy." — whose two links open the legal text in place ({@link AuthLegalContext},
 * `AuthLegalDialog`). The dialog is fetched when a link is pointed at, focused or pressed, never
 * with the page.
 */
export function AuthLegalNotice() {
  const { t } = useTranslation(AUTH_NS);
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  const legal = useMemo(() => ({ doc, onClose: () => setDoc(null) }), [doc]);

  const link = (target: LegalDoc) => (
    <button
      type="button"
      className={LINK_CLASS}
      onPointerEnter={warmLegalDialog}
      onFocus={warmLegalDialog}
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
      {/* Once fetched it stays mounted, so closing it plays its exit. */}
      {doc !== null || loadAuthLegalDialog.peek() ? (
        <AuthLegalContext.Provider value={legal}>
          <LazyOverlay
            load={loadAuthLegalDialog}
            title={doc ? t(AUTH_KEYS.auth.legal[doc].title) : ''}
            onDismiss={legal.onClose}
            pending={<LazyOverlaySkeleton className="h-80 max-w-130 rounded-3xl" />}
          />
        </AuthLegalContext.Provider>
      ) : null}
    </>
  );
}
