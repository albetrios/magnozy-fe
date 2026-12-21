import { z } from 'zod';

import { api } from '@/core/http/api.ts';

/** TanStack Query keys for the signed-in person's own settings. */
export const userSettingsQueryKeys = {
  /**
   * `GET /users/me/settings` — the one read of the person's own settings, shared by everything that
   * reads a field of it (the organization that opens at sign-in, the account's theme), so a screen that
   * needs both sends one request.
   */
  settings: () => ['account', 'settings'] as const,
};

/** The fields of `/users/me/settings` the website reads. */
export interface UserSettings {
  /** The organization pinned to open at sign-in — `null` for the organization used last. */
  signInWorkspaceId: string | null;
  /** The account's Light (`false`) or Dark (`true`) — `null` when the answer has no such field. */
  isDarkModeEnabled: boolean | null;
}

/** A backend that predates a field answers without it, which reads as `null`. */
const userSettingsWire = z.object({
  default_organization_id: z.string().nullable().optional(),
  is_dark_mode_enabled: z.boolean().nullable().optional(),
});

const signInWorkspaceOf = (data: unknown): string | null =>
  userSettingsWire.parse(data).default_organization_id ?? null;

/**
 * The signed-in person's settings (`GET /users/me/settings`): the organization pinned to open at
 * sign-in — `null` for the automatic default, the organization used last; magnozy-be also answers
 * `null` while a pinned organization is no longer one the person actively belongs to — and the
 * account's Light or Dark (`is_dark_mode_enabled`).
 */
export async function fetchUserSettings(): Promise<UserSettings> {
  const response = await api.get('/users/me/settings');
  const wire = userSettingsWire.parse(response.data);
  return {
    signInWorkspaceId: wire.default_organization_id ?? null,
    isDarkModeEnabled: wire.is_dark_mode_enabled ?? null,
  };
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

/**
 * Save the account's Light (`false`) or Dark (`true`) — `PATCH /users/me/settings`
 * `{ is_dark_mode_enabled }`. System has no value here: it stays on the device.
 */
export async function saveDarkMode(enabled: boolean): Promise<void> {
  await api.patch('/users/me/settings', { body: { is_dark_mode_enabled: enabled } });
}
