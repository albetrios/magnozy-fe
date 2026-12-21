import { platformConfig } from '@/core/config/env.ts';
import { queryClient } from '@/core/http/queryClient.ts';
import {
  fetchUserSettings,
  userSettingsQueryKeys,
} from '@/shared/api/user-settings-api.ts';
import { useAuthStore } from '@/shared/store/useAuthStore/index.ts';

import { useThemeStore } from './useThemeStore.ts';

/**
 * Bring the account's Light or Dark to this device whenever a signed-in session
 * starts — a sign-in, or a load that restores the session (#34, D9).
 *
 * @remarks
 * - **Once per session start**: it follows who is signed in, so the token
 *   refreshes that set the same user again ask nothing; a sign-out and the next
 *   sign-in ask again.
 * - **One request**: it reads `GET /users/me/settings` through the query the
 *   account menu's sign-in organization uses (`userSettingsQueryKeys.settings`),
 *   so a settings read already made or in flight is shared, never repeated.
 * - What this device then does is {@link useThemeStore}'s `syncAccountDarkMode`
 *   (System stays per device; only a change is followed). An answer that lands
 *   after a sign-out, or for someone else, is dropped; a failed read keeps this
 *   device's mode.
 * - A theme-locked deployment (`VITE_THEME_LOCK`) pins the mode: nothing is read.
 *
 * @returns Stop following.
 */
export function startAccountThemeFollow(): () => void {
  if (platformConfig.themeLock) return () => undefined;
  let followedUserId: string | null = null;
  const follow = (userId: string | null) => {
    if (userId === followedUserId) return;
    followedUserId = userId;
    if (userId === null) return;
    queryClient
      .fetchQuery({
        queryKey: userSettingsQueryKeys.settings(),
        queryFn: fetchUserSettings,
      })
      .then((settings) => {
        if (followedUserId !== userId) return;
        useThemeStore.getState().syncAccountDarkMode(settings.isDarkModeEnabled);
      })
      .catch(() => undefined);
  };
  follow(useAuthStore.getState().user?.id ?? null);
  return useAuthStore.subscribe((state) => follow(state.user?.id ?? null));
}
