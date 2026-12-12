import { isHttpError } from '@/shared/errors/HttpError.ts';
import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';

import { fetchInvitationPreview } from '../../invite.api.ts';

/** Cache key for one invitation's preview — the token stays out of it. */
export const invitationPreviewQueryKey = (invitationId: string) =>
  ['tenancy', 'invitation-preview', invitationId] as const;

/**
 * The invitation behind an emailed link. Waits for a token (none means the card
 * shows the withdrawn state). A 404 is an answer — an unknown id or a wrong
 * token — so it is not retried. No toast: the card itself switches to the
 * matching state (workspace-invitation.md, Forms → Error display).
 */
export function useInvitationPreview(invitationId: string, token: string) {
  return useAppQuery({
    queryKey: invitationPreviewQueryKey(invitationId),
    queryFn: () => fetchInvitationPreview(invitationId, token),
    enabled: token !== '',
    notifyOnError: false,
    retry: (failureCount, error) =>
      !(isHttpError(error) && error.status === 404) && failureCount < 2,
  });
}
