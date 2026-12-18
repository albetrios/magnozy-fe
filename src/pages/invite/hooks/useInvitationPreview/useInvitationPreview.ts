import { useAppQuery } from '@/shared/hooks/useAppQuery/index.ts';

import { fetchInvitationPreview } from '../../invite.api.ts';

/** Cache key for one invitation's preview — the token stays out of it. */
export const invitationPreviewQueryKey = (invitationId: string) =>
  ['tenancy', 'invitation-preview', invitationId] as const;

/**
 * The invitation behind an emailed link. Waits for a token (none means the card
 * shows the withdrawn state). Retries follow the app's default rule
 * (`core/http/queryClient.ts`): any 4xx — a malformed id, an unknown invitation, a
 * wrong token — is an answer and is asked once; only a dropped connection or a 5xx is
 * retried (Lane 2 bug #2). No toast: the card itself switches to the matching state
 * (workspace-invitation.md, Forms → Error display).
 */
export function useInvitationPreview(invitationId: string, token: string) {
  return useAppQuery({
    queryKey: invitationPreviewQueryKey(invitationId),
    queryFn: () => fetchInvitationPreview(invitationId, token),
    enabled: token !== '',
    notifyOnError: false,
  });
}
