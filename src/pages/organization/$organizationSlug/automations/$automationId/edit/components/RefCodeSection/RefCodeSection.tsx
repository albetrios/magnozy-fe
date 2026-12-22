import { useFormContext, useFormState, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { ERRORS_KEYS, ERRORS_NS } from '@/lib/i18n/errors.constants.ts';
import { copyText } from '@/lib/sensitive-clipboard.ts';
import { QrCode } from '@/shared/components/QrCode/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Copy } from '@/shared/icons/index.ts';
import { notify } from '@/shared/notify/index.ts';

import {
  BUILDER_KEYS as KEYS,
  BUILDER_NS,
  BUILDER_TEST_IDS as IDS,
} from '../../edit.constants.ts';
import { BUILDER_LIMITS, type BuilderValues } from '../../edit.contracts.ts';
import { Field } from '../Field/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/** A link / QR code start as it is saved: its name, and the link magnozy-be built from it. */
export interface SavedRefLink {
  name: string;
  /** `null` when magnozy-be has no link for it (the account has no username). */
  url: string | null;
}

/**
 * The code is made to be shared, printed or screenshotted: dark on light in either theme, since
 * some scanners read no light-on-dark code.
 */
const QR_INK = 'oklch(0.145 0 0)';
const QR_PAPER = 'oklch(0.985 0 0)';

/**
 * The finished link: its text (one click selects it all), Copy, and its QR code.
 *
 * @remarks
 * A viewer's builder sits in a disabled fieldset, where no button works: Copy is hidden there
 * and the text is what they copy.
 */
function RefLink({ url }: { url: string }) {
  const { t } = useTranslation(BUILDER_NS);
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2 rounded-md border py-1 ps-3 pe-1">
        <p className="min-h-8 min-w-0 flex-1 content-center text-[0.8125rem] font-medium">
          <span dir="ltr" data-testid={IDS.refLink} className="wrap-anywhere select-all">
            {url}
          </span>
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="disabled:hidden"
          aria-label={t(KEYS.refCode.copy)}
          data-testid={IDS.refLinkCopy}
          onClick={() => {
            void copyText(url).then((copied) =>
              copied
                ? notify.success(t(KEYS.refCode.copied))
                : notify.error(
                    t(ERRORS_KEYS.frontend.account.copyFailed, { ns: ERRORS_NS }),
                  ),
            );
          }}
        >
          <Copy aria-hidden />
        </Button>
      </div>
      <div
        data-slot="card"
        className="bg-card dark:bg-foreground flex size-44 items-center justify-center rounded-xl border p-3"
        data-testid={IDS.refLinkQr}
      >
        <QrCode
          data={url}
          foreground={QR_INK}
          background={QR_PAPER}
          role="img"
          aria-label={t(KEYS.refCode.qrAria)}
        />
      </div>
    </div>
  );
}

/**
 * The ref link / QR code name (Ref URL trigger): letters, digits and dashes, up to 64. A name
 * the server refuses (its pattern, or taken by another automation) shows its message under the
 * field until the name changes (#42). Once the name is saved, the finished link follows with Copy
 * and its QR code; a new or edited name says to save first (bug 40).
 */
export function RefCodeSection({
  saved = null,
  onHover,
}: {
  saved?: SavedRefLink | null;
  onHover?: SectionHover;
}) {
  const { t } = useTranslation(BUILDER_NS);
  const { control, register, clearErrors } = useFormContext<BuilderValues>();
  const { errors } = useFormState<BuilderValues>({ name: 'refCode' });
  const name = useWatch({ control, name: 'refCode' }).trim();
  const isSaved = name !== '' && name === saved?.name;
  return (
    <SectionShell step="refCode" title={t(KEYS.refCode.title)} onHover={onHover}>
      <Field
        label={t(KEYS.refCode.title)}
        help={t(KEYS.refCode.help)}
        error={errors.refCode?.message}
        errorTestId="builder-ref-code-error"
      >
        {(id, errorId) => (
          <Input
            id={id}
            // The server's message goes as the name changes — a Save re-checks it anyway, and
            // go-live's quiet save leaves no submit to re-check it on.
            {...register('refCode', { onChange: () => clearErrors('refCode') })}
            aria-invalid={errorId ? true : undefined}
            aria-describedby={errorId}
            maxLength={BUILDER_LIMITS.refCode}
            placeholder={t(KEYS.refCode.placeholder)}
            data-testid="builder-ref-code"
          />
        )}
      </Field>
      {isSaved ? (
        saved.url && <RefLink url={saved.url} />
      ) : (
        <p className="text-muted-foreground text-[0.78125rem]">
          {t(KEYS.refCode.saveFirst)}
        </p>
      )}
    </SectionShell>
  );
}
