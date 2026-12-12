import { isHttpError } from '@/shared/errors/HttpError.ts';

/*
 * The automation routes' refusals the screens answer in their own words (meepzo-be
 * automation.routes.ts): a status change inside 10s, and a go-live with content problems.
 */

interface ErrorBody {
  reason?: unknown;
  retry_after_seconds?: unknown;
  errors?: unknown;
}

function bodyOf(error: unknown): ErrorBody {
  if (!(isHttpError(error) && error.data && typeof error.data === 'object')) return {};
  const inner = (error.data as { error?: unknown }).error;
  return inner && typeof inner === 'object' ? (inner as ErrorBody) : {};
}

/** Seconds left on a `409 automation_recently_changed`, or `null` for any other error. */
export function recentlyChangedSeconds(error: unknown): number | null {
  const body = bodyOf(error);
  if (body.reason !== 'automation_recently_changed') return null;
  if (typeof body.retry_after_seconds === 'number')
    return Math.max(1, body.retry_after_seconds);
  return isHttpError(error) && error.retryAfterSeconds ? error.retryAfterSeconds : 1;
}

/** One go-live problem: the step path and its message. */
export interface ReadinessProblem {
  field: string;
  message: string;
}

/** The problems of a `409 automation_not_ready` (or a live save's 400), or `null`. */
export function readinessProblems(error: unknown): ReadinessProblem[] | null {
  const body = bodyOf(error);
  if (!Array.isArray(body.errors) || body.errors.length === 0) return null;
  const problems = body.errors.flatMap((item: unknown) => {
    if (!item || typeof item !== 'object') return [];
    const { field, message } = item as { field?: unknown; message?: unknown };
    return typeof message === 'string'
      ? [{ field: typeof field === 'string' ? field : '', message }]
      : [];
  });
  return problems.length > 0 ? problems : null;
}
