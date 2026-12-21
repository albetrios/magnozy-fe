import { useFormContext, useFormState } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import { Input } from '@/shared/components/ui/input.tsx';

import { BUILDER_KEYS as KEYS, BUILDER_NS } from '../../edit.constants.ts';
import { BUILDER_LIMITS, type BuilderValues } from '../../edit.contracts.ts';
import { Field } from '../Field/index.ts';
import { type SectionHover, SectionShell } from '../SectionShell/index.ts';

/**
 * The ref link / QR code name (Ref URL trigger): letters, digits and dashes, up to 64. A name
 * the server refuses shows its message under the field (#42).
 */
export function RefCodeSection({ onHover }: { onHover?: SectionHover }) {
  const { t } = useTranslation(BUILDER_NS);
  const { register } = useFormContext<BuilderValues>();
  const { errors } = useFormState<BuilderValues>({ name: 'refCode' });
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
            {...register('refCode')}
            aria-invalid={errorId ? true : undefined}
            aria-describedby={errorId}
            maxLength={BUILDER_LIMITS.refCode}
            placeholder={t(KEYS.refCode.placeholder)}
            data-testid="builder-ref-code"
          />
        )}
      </Field>
    </SectionShell>
  );
}
