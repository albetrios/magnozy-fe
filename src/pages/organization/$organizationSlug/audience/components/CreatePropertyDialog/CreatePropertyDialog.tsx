import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import {
  ResponsiveDialog,
  ResponsiveDialogBody,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogFooter,
  ResponsiveDialogTitle,
} from '@/shared/components/ResponsiveDialog/index.ts';
import { Button } from '@/shared/components/ui/button.tsx';
import { Input } from '@/shared/components/ui/input.tsx';
import { Label } from '@/shared/components/ui/label.tsx';
import { resetFormInPlace } from '@/shared/hooks/useEditingRecord/index.ts';

import {
  AUDIENCE_KEYS,
  AUDIENCE_NS,
  AUDIENCE_TEST_IDS,
} from '../../audience.constants.ts';
import {
  PROPERTY_LABEL_MAX_CHARACTERS,
  PROPERTY_TYPES,
  type PropertyForm,
  propertyFormSchema,
  type PropertyType,
} from '../../shared/audience-contracts.ts';
import { propertyOptionsOf } from '../../shared/hooks/useAudience/index.ts';

const KEYS = AUDIENCE_KEYS.property;

/** The form a fresh dialog opens on, and the one a closed dialog goes back to. */
const EMPTY_PROPERTY: PropertyForm = { label: '', type: 'text', options: '' };

/**
 * Create a custom property (audience.md › Forms 6–8): a name, a type, and for
 * "One of a list" at least two comma-separated options, previewed as chips.
 * The new property becomes a column, switched on.
 */
export function CreatePropertyDialog({
  open,
  onOpenChange,
  busy,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  busy: boolean;
  onSubmit: (values: PropertyForm) => Promise<unknown>;
}) {
  const { t } = useTranslation(AUDIENCE_NS);
  const form = useForm<PropertyForm>({
    resolver: zodResolver(propertyFormSchema),
    defaultValues: EMPTY_PROPERTY,
  });
  const type = useWatch({ control: form.control, name: 'type' });
  const options = useWatch({ control: form.control, name: 'options' });
  const { errors } = form.formState;
  const close = (next: boolean) => {
    if (!next) resetFormInPlace(form, EMPTY_PROPERTY);
    onOpenChange(next);
  };
  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values);
    close(false);
  });

  return (
    <ResponsiveDialog open={open} onOpenChange={close}>
      <ResponsiveDialogContent
        data-testid={AUDIENCE_TEST_IDS.propertyDialog}
        className="sm:max-w-108"
      >
        <form onSubmit={submit} noValidate className="flex flex-col gap-4">
          {/* Title and description sit together (prototype: 4px apart, not the form's 16);
              on a phone the sheet header's own 12px bottom pad is taken back too. */}
          <div className="flex flex-col gap-1">
            <ResponsiveDialogTitle>{t(KEYS.title)}</ResponsiveDialogTitle>
            <ResponsiveDialogDescription className="max-sm:-mt-3">
              {t(KEYS.sub)}
            </ResponsiveDialogDescription>
          </div>
          <ResponsiveDialogBody className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="audience-property-name">{t(KEYS.name)}</Label>
              <Input
                id="audience-property-name"

                maxLength={PROPERTY_LABEL_MAX_CHARACTERS}
                placeholder={t(KEYS.namePlaceholder)}
                aria-invalid={errors.label ? true : undefined}
                data-testid={AUDIENCE_TEST_IDS.propertyName}
                className="max-sm:h-12 max-sm:text-base"
                {...form.register('label')}
              />
              {errors.label ? (
                <p role="alert" className="text-destructive text-caption">
                  {t(KEYS.nameError)}
                </p>
              ) : null}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="audience-property-type">{t(KEYS.type)}</Label>
              <select
                id="audience-property-type"
                value={type}
                data-slot="select"
                data-testid={AUDIENCE_TEST_IDS.propertyType}
                onChange={(event) =>
                  form.setValue('type', event.target.value as PropertyType, {
                    shouldValidate: false,
                  })
                }
                // `!` on phones: the theme's unlayered native-select rule (13.5px) outranks a
                // plain utility, so the 16px the prototype shows needs the important flag.
                className="border-input bg-background h-11 w-full rounded-xl border px-3 text-sm max-sm:h-12 max-sm:text-base!"
              >
                {PROPERTY_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {t(KEYS.types[value])}
                  </option>
                ))}
              </select>
            </div>
            {type === 'one_of' ? (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="audience-property-options">{t(KEYS.options)}</Label>
                <Input
                  id="audience-property-options"
                  placeholder={t(KEYS.optionsPlaceholder)}
                  aria-invalid={errors.options ? true : undefined}
                  data-testid={AUDIENCE_TEST_IDS.propertyOptions}
                  {...form.register('options')}
                />
                <div className="flex flex-wrap gap-1">
                  {propertyOptionsOf(options).map((option) => (
                    <span
                      key={option.value}
                      data-slot="pill"
                      className="bg-muted text-caption rounded-full px-2.5 py-0.5"
                    >
                      {option.label}
                    </span>
                  ))}
                </div>
                {errors.options ? (
                  <p role="alert" className="text-destructive text-caption">
                    {t(KEYS.optionsError)}
                  </p>
                ) : null}
              </div>
            ) : null}
          </ResponsiveDialogBody>
          <ResponsiveDialogFooter className="max-sm:grid max-sm:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              className="max-sm:h-12 max-sm:text-base max-sm:font-semibold"
              onClick={() => close(false)}
            >
              {t(KEYS.cancel)}
            </Button>
            <Button
              type="submit"
              isLoading={busy}
              data-testid={AUDIENCE_TEST_IDS.propertySubmit}
              className="max-sm:h-12 max-sm:text-base max-sm:font-semibold"
            >
              {t(KEYS.create)}
            </Button>
          </ResponsiveDialogFooter>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
