import { z } from 'zod';

import { api } from '@/core/http/api.ts';

import { PLAN_LACKS_FEATURE } from './automation-errors.ts';

/**
 * The builder parts a plan switch turns on — magnozy-be's features of the same names
 * (`channel-account-capabilities.constants.ts`), off on the Free plan: "Ask for their email",
 * "Ask for their phone number" and "Reply like a person".
 */
export const PLAN_LOCKABLE_FEATURES = [
  'email_ask',
  'phone_ask',
  'reply_like_person',
] as const;

/** One of {@link PLAN_LOCKABLE_FEATURES}. */
export type PlanLockableFeature = (typeof PLAN_LOCKABLE_FEATURES)[number];

/**
 * Zod schema for `GET /app/social/channel-accounts/{channel_account_id}/capabilities` as the
 * builder reads it: each feature, whether this account may use it and, when not, why
 * (`plan_lacks_feature` among the reasons) — the same check go-live refuses with. `feature` and
 * `reason` stay plain strings: a feature or reason magnozy-be adds later must not fail the read.
 */
const channelAccountCapabilitiesWire = z.object({
  features: z.array(
    z.object({
      feature: z.string(),
      is_allowed: z.boolean(),
      reason: z.string().nullish(),
    }),
  ),
});

/**
 * `GET /app/social/channel-accounts/{channel_account_id}/capabilities` — the builder parts this
 * account's plan leaves off: each of {@link PLAN_LOCKABLE_FEATURES} the server answers
 * `is_allowed: false` with `plan_lacks_feature` (#39). Every role may read it
 * (`channel-account:read`); a part refused for another reason (a Meta permission) is not a plan
 * lock and is left to go-live's own check.
 */
export async function listPlanLockedFeatures(
  channelAccountId: string,
): Promise<PlanLockableFeature[]> {
  const res = await api.get(
    '/app/social/channel-accounts/{channel_account_id}/capabilities',
    {
      params: { channel_account_id: channelAccountId },
    },
  );
  const { features } = channelAccountCapabilitiesWire.parse(res.data);
  return PLAN_LOCKABLE_FEATURES.filter((lockable) =>
    features.some(
      ({ feature, is_allowed, reason }) =>
        feature === lockable && !is_allowed && reason === PLAN_LACKS_FEATURE,
    ),
  );
}
