import { api } from '@/core/http/api.ts';

import {
  type AutomationDetail,
  automationDetailWire,
  automationStepsWire,
  type AutomationWriteBody,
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
