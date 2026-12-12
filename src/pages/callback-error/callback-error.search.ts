import { z } from 'zod';

/**
 * URL search-param schema for `/auth/callback-error`. `reason` says why the
 * provider hand-off failed — the copy is the same for every reason (the design
 * has one message); it is kept for support and analytics. An unknown value is
 * dropped, never echoed.
 */
export const CALLBACK_ERROR_REASONS = [
  'access_denied',
  'invalid_state',
  'server_error',
] as const;

const reasonSchema = z.enum(CALLBACK_ERROR_REASONS);

export type CallbackErrorReason = z.infer<typeof reasonSchema>;

export interface CallbackErrorSearch {
  reason?: CallbackErrorReason;
}

export function validateCallbackErrorSearch(
  search: Record<string, unknown>,
): CallbackErrorSearch {
  const parsed = reasonSchema.safeParse(search.reason);
  return parsed.success ? { reason: parsed.data } : {};
}
