import { API_BASE_PATH } from '@/core/config/constants.ts';
import { apiClient } from '@/core/http/fetch-client.ts';

/** The theme picked in Appearance: light, dark or follow the system. */
export type ThemeChoice = 'light' | 'dark' | 'system';

/**
 * magnozy-be keeps one boolean (`PATCH /users/me/settings {is_dark_mode_enabled}`,
 * user.routes.ts:325), so Light and Dark save to the account and System stays on
 * this device (it has nothing to write).
 */
export function darkModeFor(theme: ThemeChoice): boolean | null {
  if (theme === 'system') return null;
  return theme === 'dark';
}

/** Saves the account's dark-mode preference to magnozy-be (`PATCH /users/me/settings`). */
export async function saveDarkMode(enabled: boolean): Promise<void> {
  await apiClient.patch(`${API_BASE_PATH}/users/me/settings`, {
    is_dark_mode_enabled: enabled,
  });
}
