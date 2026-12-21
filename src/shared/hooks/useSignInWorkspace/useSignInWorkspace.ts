import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import i18n from '@/lib/i18n/i18n.ts';
import {
  fetchUserSettings,
  saveSignInWorkspace,
  type UserSettings,
  userSettingsQueryKeys,
} from '@/shared/api/user-settings-api.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { LAYOUT_KEYS, LAYOUT_NS } from '@/shared/layouts/layout.constants.ts';
import { notify } from '@/shared/notify/index.ts';
import {
  type MyOrganizationSummary,
  useMyOrganizationSummaries,
} from '@/shared/tenancy/my-organization-summaries.ts';

/** The organization that opens at sign-in, the organizations to choose from, and an optimistic setter. */
export interface UseSignInWorkspaceResult {
  /** The person's organizations (team organizations), in the order the list serves them. */
  organizations: readonly MyOrganizationSummary[];
  /** The pinned organization's id, or `null` for "the organization I used last". */
  pinnedId: string | null;
  /** Two or more organizations and the choice is known — the only time there is something to choose. */
  canChoose: boolean;
  /** Pin an organization, or `null` for automatic; shows at once, rolls back on failure. */
  choose: (organizationId: string | null) => void;
}

const keys = LAYOUT_KEYS.app.signInWorkspace;

/** The pinned organization, read from the settings every reader of `/users/me/settings` shares. */
const selectPinned = (settings: UserSettings): string | null =>
  settings.signInWorkspaceId;

/**
 * The organization that opens at sign-in: automatic — the
 * organization used last — unless the person pins one. Shared by Settings › Account and the account
 * menu, under the one `/users/me/settings` query key (the account's theme reads it too), so a change
 * in either shows in both and the settings are fetched once.
 *
 * @remarks
 * - A pin that is not among the person's organizations (the list moved first) reads as automatic, as
 *   magnozy-be itself treats it.
 * - The change shows at once; a toast names the result. A failed save puts the previous choice
 *   back and says why.
 */
export function useSignInWorkspace(): UseSignInWorkspaceResult {
  const queryClient = useQueryClient();
  const queryKey = userSettingsQueryKeys.settings();
  const summaries = useMyOrganizationSummaries();
  const pinned = useQuery({
    queryKey,
    queryFn: fetchUserSettings,
    staleTime: 60_000,
    select: selectPinned,
  });
  // Only the pin changes here; every other field of the settings stays as read.
  const setPinned = (organizationId: string | null) =>
    queryClient.setQueryData<UserSettings>(queryKey, (current) => ({
      signInWorkspaceId: organizationId,
      isDarkModeEnabled: current?.isDarkModeEnabled ?? null,
    }));

  const organizations = (summaries.data ?? []).filter(
    (organization) => organization.type === 'TEAM',
  );

  const mutation = useMutation({
    mutationFn: saveSignInWorkspace,
    onMutate: async (next: string | null) => {
      await queryClient.cancelQueries({ queryKey });
      const previous =
        queryClient.getQueryData<UserSettings>(queryKey)?.signInWorkspaceId ?? null;
      setPinned(next);
      return { previous };
    },
    onSuccess: (saved) => {
      setPinned(saved);
      const name = organizations.find((organization) => organization.id === saved)?.name;
      notify.success(
        name
          ? i18n.t(keys.savedWorkspace, { ns: LAYOUT_NS, name })
          : i18n.t(keys.savedAutomatic, { ns: LAYOUT_NS }),
      );
    },
    onError: (error, _next, context) => {
      setPinned(context?.previous ?? null);
      reportError(error, { scope: 'sign-in-workspace-save' });
      notify.error(mapFrontendError(error));
    },
  });

  const { mutate } = mutation;
  const choose = useCallback((next: string | null) => mutate(next), [mutate]);
  const pinnedId =
    pinned.data && organizations.some((organization) => organization.id === pinned.data)
      ? pinned.data
      : null;

  return {
    organizations,
    pinnedId,
    canChoose: organizations.length >= 2 && pinned.isSuccess,
    choose,
  };
}
