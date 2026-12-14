import { z } from 'zod';

/**
 * URL search-param schema for `/auth/callback-error`. `reason` says why the
 * provider hand-off failed — the copy is the same for every reason (the design
 * has one message); it is kept for support and analytics. An unknown value is
 * dropped, never echoed.
 */
const CALLBACK_ERROR_REASONS = [
  'access_denied',
  'invalid_state',
  'server_error',
] as const;

const reasonSchema = z.enum(CALLBACK_ERROR_REASONS);

type CallbackErrorReason = z.infer<typeof reasonSchema>;

/**
 * URL search params of the callback-error page: the optional reason the provider hand-off
 * failed.
 */
export interface CallbackErrorSearch {
  reason?: CallbackErrorReason;
}

/**
 * routeTree's `validateSearch` for the callback-error page: keeps `reason` only when it
 * is a known value; an unknown one is dropped.
 */
export function validateCallbackErrorSearch(
  search: Record<string, unknown>,
): CallbackErrorSearch {
  const parsed = reasonSchema.safeParse(search.reason);
  return parsed.success ? { reason: parsed.data } : {};
}
