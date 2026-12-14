import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { describe, expect, it } from 'vitest';

import { useBuilderField } from './useBuilderField.ts';

function Wrapper({ children }: { children: ReactNode }) {
  const form = useForm({ defaultValues: { name: 'Guide', followOn: false } });
  return <FormProvider {...form}>{children}</FormProvider>;
}

describe('useBuilderField', () => {
  it('reads and writes one value', () => {
    const { result } = renderHook(() => useBuilderField('followOn'), {
      wrapper: Wrapper,
    });
    expect(result.current[0]).toBe(false);
    act(() => result.current[1](true));
    expect(result.current[0]).toBe(true);
  });
});
