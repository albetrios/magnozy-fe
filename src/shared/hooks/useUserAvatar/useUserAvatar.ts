import { removeUserAvatar, uploadUserAvatar } from '@/shared/api/user-avatar-api.ts';
import { useAppMutation } from '@/shared/hooks/useAppMutation/index.ts';
import { meContextQueryKey } from '@/shared/tenancy/me-context.ts';

/**
 * Everything that reads the user's avatar, invalidated together.
 *
 * @remarks
 * `avatar_url` arrives as a **short-lived signed** read URL, so the cached value is not just
 * stale after a change — it expires on its own. Invalidating me-context is what re-signs it.
 */
const AVATAR_DEPENDENT_KEYS = [meContextQueryKey];

/**
 * Upload a new avatar through the real storage flow.
 *
 * @remarks
 * One mutation covers presign → storage write → confirm → attach, so `isPending` spans the
 * whole wait rather than going quiet during the part that takes longest.
 *
 * A failure at any step leaves the previous avatar in place — magnozy-be only rewrites the user
 * row once the object is confirmed in storage — so there is nothing to roll back.
 *
 * No success toast here: the caller shows the one the design words ("Photo updated").
 */
export function useUploadUserAvatar() {
  return useAppMutation({
    mutationFn: (file: File) => uploadUserAvatar(file),
    invalidateKeys: AVATAR_DEPENDENT_KEYS,
  });
}

/** Clear the avatar (`DELETE /users/me/avatar`); the caller shows the success toast. */
export function useRemoveUserAvatar() {
  return useAppMutation({
    mutationFn: removeUserAvatar,
    invalidateKeys: AVATAR_DEPENDENT_KEYS,
  });
}
