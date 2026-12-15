import { z } from 'zod';

import { api } from '@/core/http/api.ts';

/** TanStack Query keys for the signed-in person's own settings. */
export const userSettingsQueryKeys = {
  /** The organization pinned to open at sign-in — `null` for the organization used last. */
  signInWorkspace: () => ['account', 'settings', 'sign-in-workspace'] as const,
};

/**
 * The one field of `/users/me/settings` this module reads. A backend that predates it answers
 * without the field, which reads as automatic.
 */
const signInWorkspaceWire = z.object({
  default_organization_id: z.string().nullable().optional(),
});

const signInWorkspaceOf = (data: unknown): string | null =>
  signInWorkspaceWire.parse(data).default_organization_id ?? null;

/**
 * The organization pinned to open at sign-in (`GET /users/me/settings` › `default_organization_id`), or
 * `null` for the automatic default — the organization used last. magnozy-be also answers `null` while a
 * pinned organization is no longer one the person actively belongs to.
 */
export async function fetchSignInWorkspace(): Promise<string | null> {
  const response = await api.get('/users/me/settings');
  return signInWorkspaceOf(response.data);
}

/**
 * Pin an organization to open at sign-in, or `null` to go back to the organization used last
 * (`PATCH /users/me/settings`). Answers what magnozy-be saved. An organization the person does not
 * actively belong to is a `422` with `reason: default_organization_unavailable`.
 */
export async function saveSignInWorkspace(
  organizationId: string | null,
): Promise<string | null> {
  const response = await api.patch('/users/me/settings', {
    body: { default_organization_id: organizationId },
  });
  return signInWorkspaceOf(response.data);
}
