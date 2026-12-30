import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useFirstReadsDone } from './useFirstReadsDone.ts';

/** A screen with one read, answered by `answer()`. */
function renderScreen() {
  let answer: (value: string) => void = () => {};
  const read = new Promise<string>((resolve) => {
    answer = resolve;
  });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const view = renderHook(
    () => {
      useQuery({ queryKey: ['screen'], queryFn: () => read });
      return useFirstReadsDone();
    },
    { wrapper },
  );
  return { view, client, answer: () => act(async () => answer('done')) };
}

const pass = (milliseconds: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });

describe('useFirstReadsDone', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('waits for the screen’s read and a quiet moment after it', async () => {
    const { view, answer } = renderScreen();
    await pass(1_000);
    expect(view.result.current).toBe(false);

    await answer();
    expect(view.result.current).toBe(false);
    await pass(250);
    expect(view.result.current).toBe(true);
  });

  it('stays true when a later read starts', async () => {
    const { view, client, answer } = renderScreen();
    await answer();
    await pass(250);
    void client.query({ queryKey: ['later'], queryFn: () => new Promise(() => {}) });
    await pass(250);
    expect(view.result.current).toBe(true);
  });

  it('does not wait forever for a stuck read', async () => {
    const { view } = renderScreen();
    await pass(1_400);
    expect(view.result.current).toBe(false);
    await pass(200);
    expect(view.result.current).toBe(true);
  });
});
