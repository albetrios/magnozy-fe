import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { HttpError } from '@/shared/errors/HttpError.ts';

import { useAiWriter } from './useAiWriter.ts';

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const first = renderHook(() => useAiWriter(), { wrapper });
  const second = renderHook(() => useAiWriter(), { wrapper });
  return { first, second };
}

describe('useAiWriter', () => {
  it('answers the call result while the writer is there', async () => {
    const { first } = setup();
    expect(first.result.current.available).toBe(true);
    let text: string | null = null;
    await act(async () => {
      text = await first.result.current.write(async () => 'Hi');
    });
    expect(text).toBe('Hi');
    expect(first.result.current.available).toBe(true);
  });

  it('hides every AI control once magnozy-be says the writer is off', async () => {
    const { first, second } = setup();
    let text: string | null = 'unset';
    await act(async () => {
      text = await first.result.current.write(async () => {
        throw new HttpError('AI writer not found', 404, '/x', 'POST', {
          error: { reason: 'ai_writer_disabled' },
        });
      });
    });
    expect(text).toBeNull();
    await waitFor(() => expect(first.result.current.available).toBe(false));
    await waitFor(() => expect(second.result.current.available).toBe(false));
  });

  it('throws any other failure', async () => {
    const { first } = setup();
    await expect(
      first.result.current.write(async () => {
        throw new HttpError('Boom', 500, '/x', 'POST', {});
      }),
    ).rejects.toThrow('Boom');
    expect(first.result.current.available).toBe(true);
  });
});
