import { api, type ApiInit } from '@/core/http/api.ts';

/** The body `POST /app/automations` takes (magnozy-be `createAutomationDto`). */
export type CreateAutomationBody = NonNullable<
  ApiInit<'/app/automations', 'post'>['body']
>;

/**
 * `POST /app/automations` — the first automation, made from the goal's template. The
 * idempotency key is the wizard's own (workspace + goal + account), so a retried Go live after a
 * failed go-live never makes a second automation.
 */
export async function createOnboardingAutomation(
  body: CreateAutomationBody,
  idempotencyKey: string,
): Promise<{ id: string; name: string }> {
  const res = await api.post('/app/automations', { body, idempotencyKey });
  const id = res.data?.id;
  if (!id) throw new Error('magnozy-be answered no automation id');
  return { id, name: res.data?.name ?? body.name };
}

/** `POST /app/automations/{id}/go-live` — `409 automation_not_ready` names what is missing. */
export async function goLiveOnboardingAutomation(automationId: string): Promise<void> {
  await api.post('/app/automations/{automation_id}/go-live', {
    params: { automation_id: automationId },
    body: {},
  });
}

/** The workspace's Instagram accounts (`GET /app/social/channel-accounts`): ids, handles and pauses. */
export async function listOnboardingAccounts(): Promise<
  { id: string; handle: string; isPaused: boolean }[]
> {
  const res = await api.get('/app/social/channel-accounts', {
    query: { channel: 'instagram' },
  });
  const rows: unknown[] = Array.isArray(res.data) ? res.data : [];
  return rows.flatMap((row) => {
    if (!row || typeof row !== 'object') return [];
    const {
      id,
      display_name: name,
      is_paused: isPaused,
    } = row as { id?: unknown; display_name?: unknown; is_paused?: unknown };
    return typeof id === 'string'
      ? [
          {
            id,
            handle: typeof name === 'string' ? name : id,
            isPaused: isPaused === true,
          },
        ]
      : [];
  });
}
