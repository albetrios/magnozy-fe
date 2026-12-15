import { skipToken, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { isAiWriterUnavailable } from '@/shared/api/ai-writer-api.ts';

/**
 * The session's "AI writer is not there" mark: set by the first call magnozy-be refuses as off,
 * not allowed or personal-organization; cleared with the cache (sign-out, workspace switch).
 */
const AI_WRITER_UNAVAILABLE_KEY = ['ai-writer', 'unavailable'] as const;

/** What {@link useAiWriter} gives an AI control. */
export interface AiWriter {
  /** Whether the AI controls show: `false` once magnozy-be said the writer is not there. */
  available: boolean;
  /**
   * Runs one AI call. Answers its result, or `null` when magnozy-be said the writer is not
   * there (the controls then hide, with no toast); any other failure is thrown.
   */
  write: <T>(call: () => Promise<T>) => Promise<T | null>;
}

/**
 * The AI controls' shared availability: every AI button reads one mark, so the first refusal
 * (`404 ai_writer_disabled`, a `403`, a personal organization's `422`) hides them all.
 */
export function useAiWriter(): AiWriter {
  const queryClient = useQueryClient();
  const unavailable = useQuery({
    queryKey: AI_WRITER_UNAVAILABLE_KEY,
    queryFn: skipToken,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: Number.POSITIVE_INFINITY,
  });
  const write = useCallback(
    async <T>(call: () => Promise<T>): Promise<T | null> => {
      try {
        return await call();
      } catch (error) {
        if (!isAiWriterUnavailable(error)) throw error;
        queryClient.setQueryData(AI_WRITER_UNAVAILABLE_KEY, true);
        return null;
      }
    },
    [queryClient],
  );
  return { available: unavailable.data !== true, write };
}
