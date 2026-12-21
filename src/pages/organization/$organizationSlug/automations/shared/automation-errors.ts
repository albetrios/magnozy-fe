import { isHttpError } from '@/shared/errors/HttpError.ts';

/*
 * The automation routes' refusals the screens answer in their own words (magnozy-be
 * automation.routes.ts): a status change inside 10s, a go-live with content problems, and a
 * refused past-comments read ("Answer missed comments").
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
  /**
   * magnozy-be's sub-code, when it sent one (`plan_lacks_feature` names an internal step key;
   * `feature_not_offered` a way to start waiting on Meta). magnozy-be sends it as the item's
   * `reason` (`ValidationErrorItem.reason`); an older `code` is still read.
   */
  code?: string;
}

/** The sub-code of a step the workspace's plan does not include. */
export const PLAN_LACKS_FEATURE = 'plan_lacks_feature';

/**
 * The sub-code of a way to start magnozy-be does not offer yet — it waits on Meta's approval
 * (`trigger_type` · `feature_not_offered`, bug 49).
 */
export const FEATURE_NOT_OFFERED = 'feature_not_offered';

/** The problems of a `409 automation_not_ready` (or a live save's 400), or `null`. */
export function readinessProblems(error: unknown): ReadinessProblem[] | null {
  const body = bodyOf(error);
  if (!Array.isArray(body.errors) || body.errors.length === 0) return null;
  const problems = body.errors.flatMap((item: unknown) => {
    if (!item || typeof item !== 'object') return [];
    const { field, message, code, reason } = item as {
      field?: unknown;
      message?: unknown;
      code?: unknown;
      reason?: unknown;
    };
    if (typeof message !== 'string') return [];
    const subCode = [reason, code].find(
      (value): value is string => typeof value === 'string',
    );
    return [
      {
        field: typeof field === 'string' ? field : '',
        message,
        ...(subCode === undefined ? {} : { code: subCode }),
      },
    ];
  });
  return problems.length > 0 ? problems : null;
}

/** Why magnozy-be refused a past-comments read (`POST …/backfills`), as the list words it. */
export const BACKFILL_REFUSALS = [
  'plan_lacks_feature',
  'channel_lacks_feature',
  'permission_not_granted',
  'automation_not_live',
  'automation_backfill_not_supported',
  'automation_backfill_in_progress',
] as const;

/** One of {@link BACKFILL_REFUSALS}. */
export type BackfillRefusal = (typeof BACKFILL_REFUSALS)[number];

/** The refusal of a past-comments read, or `null` for any other error. */
export function backfillRefusalOf(error: unknown): BackfillRefusal | null {
  const { reason } = bodyOf(error);
  return BACKFILL_REFUSALS.find((refusal) => refusal === reason) ?? null;
}
