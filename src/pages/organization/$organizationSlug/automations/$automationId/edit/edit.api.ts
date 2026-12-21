import { z } from 'zod';

import { API_BASE_PATH } from '@/core/config/constants.ts';
import { api } from '@/core/http/api.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

import { PLAN_LACKS_FEATURE } from '../../shared/automation-errors.ts';
import {
  type AutomationDetail,
  automationDetailWire,
  automationStepsWire,
  type AutomationWriteBody,
  channelAccountCapabilitiesWire,
  PLAN_LOCKABLE_FEATURES,
  type PlanLockableFeature,
} from './edit.contracts.ts';
import { detailFromWire } from './edit.mapping.ts';

/** The answer's record and its `steps`, parsed apart (see {@link automationStepsWire}). */
function detailOf(data: unknown): AutomationDetail {
  return detailFromWire({
    ...automationDetailWire.parse(data),
    steps: automationStepsWire.parse(data).steps,
  });
}

/** `GET /app/automations/{id}` as the builder edits it. */
export async function getAutomation(automationId: string): Promise<AutomationDetail> {
  const res = await api.get('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
  });
  return detailOf(res.data);
}

/**
 * `POST /app/automations` — the first Save of a fresh draft (L26). The idempotency key is the
 * draft's own, so a retried first Save never makes two drafts.
 */
export async function createAutomation(
  channelAccountId: string,
  body: AutomationWriteBody,
  idempotencyKey: string,
): Promise<AutomationDetail> {
  const res = await api.post('/app/automations', {
    body: {
      ...body,
      name: body.name ?? '',
      trigger_type: body.trigger_type ?? 'comment',
      channel_account_id: channelAccountId,
    } as Parameters<typeof api.post<'/app/automations'>>[1]['body'],
    idempotencyKey,
  });
  return detailOf(res.data);
}

/**
 * `PATCH /app/automations/{id}` with `expected_updated_at`, so a change someone else saved
 * meanwhile answers `409 record_changed` instead of being overwritten.
 */
export async function updateAutomation(
  automationId: string,
  body: AutomationWriteBody,
  expectedUpdatedAt: string,
): Promise<AutomationDetail> {
  const res = await api.patch('/app/automations/{automation_id}', {
    params: { automation_id: automationId },
    body: { ...body, expected_updated_at: expectedUpdatedAt },
  });
  return detailOf(res.data);
}

/** One of the account's tags with how many contacts carry it ("YOUR TAGS"). */
export interface AccountTag {
  name: string;
  count: number;
}

const accountTagWire = z
  .object({ name: z.string(), contact_count: z.number() })
  .transform((tag): AccountTag => ({ name: tag.name, count: tag.contact_count }));

/** `GET /app/contact-tags` — the account's tags with their counts, most used first. */
export async function listAccountTags(channelAccountId: string): Promise<AccountTag[]> {
  const res = await apiClient.get<unknown>(
    `${API_BASE_PATH}/app/contact-tags?channel_account_id=${encodeURIComponent(channelAccountId)}`,
  );
  return accountTagWire.array().parse(res.data);
}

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
