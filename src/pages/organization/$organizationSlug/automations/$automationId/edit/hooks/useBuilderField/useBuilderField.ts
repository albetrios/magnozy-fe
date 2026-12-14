import {
  type FieldPath,
  type PathValue,
  useFormContext,
  useWatch,
} from 'react-hook-form';

import type { BuilderValues } from '../../edit.contracts.ts';

/**
 * One builder value and its setter — the setter marks the form dirty, so the close guard and
 * Save see the change. For the controls that are not plain inputs (switches, chips, tiles).
 */
export function useBuilderField<N extends FieldPath<BuilderValues>>(
  name: N,
): [PathValue<BuilderValues, N>, (value: PathValue<BuilderValues, N>) => void] {
  const { control, setValue } = useFormContext<BuilderValues>();
  const value = useWatch({ control, name });
  const set = (next: PathValue<BuilderValues, N>) =>
    setValue(name, next, { shouldDirty: true, shouldValidate: false });
  return [value, set];
}
