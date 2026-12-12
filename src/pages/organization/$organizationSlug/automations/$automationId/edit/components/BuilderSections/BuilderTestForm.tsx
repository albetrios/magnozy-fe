import type { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';

import type { BuilderValues } from '../../edit.contracts.ts';
import { testValues } from './builder-test-values.ts';

/** The builder form around a section under test. */
export function BuilderTestForm({
  values,
  children,
}: {
  values?: BuilderValues;
  children: ReactNode;
}) {
  const form = useForm<BuilderValues>({ defaultValues: values ?? testValues() });
  return <FormProvider {...form}>{children}</FormProvider>;
}
