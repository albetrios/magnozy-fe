import { useNavigate, useParams } from '@tanstack/react-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { organizationHome } from '@/lib/routes/index.ts';
import { logout } from '@/shared/auth/service.ts';
import { PublicThemeToggle } from '@/shared/components/PublicFrame/index.ts';
import { StatusLayout } from '@/shared/components/StatusLayout/index.ts';
import { SectionErrorBoundary } from '@/shared/components/WidgetErrorBoundary/index.ts';
import { reportError } from '@/shared/errors/errorHandler.ts';
import { mapFrontendError } from '@/shared/errors/map-frontend-error.ts';
import { useConsumedSearchToken } from '@/shared/hooks/useConsumedSearchToken/index.ts';
import { notify } from '@/shared/notify/index.ts';
import { acceptInvitationAndOpenWorkspace } from '@/shared/tenancy/accept-invitation.ts';
import {
  clearStashedInviteToken,
  readStashedInviteToken,
  stashInviteToken,
} from '@/shared/tenancy/invite-token-stash.ts';
import {
  declineInvitation,
  invalidateMyInvitations,
} from '@/shared/tenancy/my-invitations.ts';

import { InviteCard, type InviteCardActions } from './components/InviteCard/index.ts';
import { useInvitationPreview } from './hooks/useInvitationPreview/index.ts';
import { ACCEPT_INVITE_TEST_IDS, AUTH_KEYS, AUTH_NS } from './invite.constants.ts';
import { inviteViewOf } from './invite-view.ts';

type Pending = 'accept' | 'decline' | 'switch' | null;

/**
 * Landing page for `/invite/$invitationId?token=…` (workspace-invitation.md):
 * the public status frame holding one card. It reads the invitation first
 * (`…/preview`) and shows what it found — the invite to answer, or why it
 * cannot be answered here (accepted, expired, revoked, another account, signed
 * out) — and writes nothing until the person chooses.
 *
 * What it keeps from the old accept-on-mount page:
 *
 * - **A join that could not open the workspace is still a join (INV-1).** The
 *   switch failing is reported and explained, and the `/` resolver takes over —
 *   never the sign-in page.
 * - **One write per gesture.** `pendingRef` flips synchronously, so a double
 *   click cannot send a second accept or decline (fe-resilient-interactions §1).
 * - **Leaving mid-flight moves nobody (INV-2).** Every branch after an await
 *   checks `aliveRef` before it navigates or sets state.
 * - **The token never rides in a URL (E-5).** It is read once and scrubbed;
 *   signing in first parks it in this tab.
 */
export function InvitePage() {
  const { t } = useTranslation(AUTH_NS);
  const { invitationId = '' } = useParams({ strict: false });
  const linkToken = useConsumedSearchToken();
  // Back from signing in: the link's token waited in this tab, not in the redirect URL (E-5).
  const [token] = useState(() => linkToken || readStashedInviteToken(invitationId));
  const navigate = useNavigate();
  const preview = useInvitationPreview(invitationId, token);
  const view = inviteViewOf({
    hasToken: token !== '',
    preview: preview.data,
    error: preview.error,
  });
  const [pending, setPending] = useState<Pending>(null);
  const pendingRef = useRef<Pending>(null);
  const aliveRef = useRef(true);

  useEffect(() => {
    // Re-armed on every run: Strict Mode's simulated remount would otherwise
    // leave it false and strand the finished accept (see INV-2 above).
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
    };
  }, []);

  /**
   * Run one write at a time; a second press while it runs is ignored. A write
   * that resolves `'left'` has sent the page away: the lock stays held, so a
   * press before the navigation lands cannot send the spent write again.
   */
  const runOnce = useCallback(
    (kind: Exclude<Pending, null>, run: () => Promise<'left' | 'stayed'>) => {
      if (pendingRef.current) return;
      pendingRef.current = kind;
      setPending(kind);
      void run().then(
        (outcome) => {
          if (outcome === 'left') return;
          pendingRef.current = null;
          if (aliveRef.current) setPending(null);
        },
        () => {
          pendingRef.current = null;
          if (aliveRef.current) setPending(null);
        },
      );
    },
    [],
  );

  /** A write failed: say why, and let the card re-read the invitation (its state may have moved). */
  const failWrite = useCallback(
    (error: unknown) => {
      if (!aliveRef.current) return;
      notify.error(mapFrontendError(error));
      void preview.refetch();
    },
    [preview],
  );

  const accept = useCallback(() => {
    runOnce('accept', async () => {
      const workspace = preview.data?.workspaceName ?? '';
      const role = preview.data?.roleName ?? '';
      try {
        clearStashedInviteToken();
        const joined = await acceptInvitationAndOpenWorkspace(invitationId, token);
        if (joined.switchError) {
          reportError(joined.switchError, {
            scope: 'accept-invite.switch',
            invitation_id: invitationId,
            organization_id: joined.organizationId,
          });
          if (!aliveRef.current) return 'left';
          notify.warning(t(AUTH_KEYS.acceptInvite.switchFailedToast));
          void navigate({ to: '/', replace: true });
          return 'left';
        }
        if (!aliveRef.current) return 'left';
        notify.success(t(AUTH_KEYS.invite.toast.joined, { workspace, role }));
        void navigate(
          joined.slug
            ? { ...organizationHome(joined.slug), replace: true }
            : { to: '/', replace: true },
        );
        return 'left';
      } catch (error) {
        failWrite(error);
        return 'stayed';
      }
    });
  }, [failWrite, invitationId, navigate, preview.data, runOnce, t, token]);

  const decline = useCallback(() => {
    runOnce('decline', async () => {
      try {
        await declineInvitation(invitationId);
        void invalidateMyInvitations();
        clearStashedInviteToken();
        if (!aliveRef.current) return 'left';
        notify.success(t(AUTH_KEYS.invite.toast.declined));
        void navigate({ to: '/login', replace: true });
        return 'left';
      } catch (error) {
        failWrite(error);
        return 'stayed';
      }
    });
  }, [failWrite, invitationId, navigate, runOnce, t]);

  const actions: InviteCardActions = {
    accept,
    decline,
    openWorkspace: () => {
      // The preview's slug (B14) opens the workspace; without one the resolver does.
      notify.success(
        t(AUTH_KEYS.invite.toast.opened, {
          workspace: preview.data?.workspaceName ?? '',
        }),
      );
      const slug = preview.data?.workspaceSlug;
      void navigate(
        slug ? { ...organizationHome(slug), replace: true } : { to: '/', replace: true },
      );
    },
    signIn: () => {
      stashInviteToken(invitationId, token);
      void navigate({ to: '/login', search: { redirect: `/invite/${invitationId}` } });
    },
    switchAccount: () => {
      runOnce('switch', async () => {
        stashInviteToken(invitationId, token);
        await logout();
        return 'left';
      });
    },
    retry: () => void preview.refetch(),
  };

  if (!invitationId) return null;

  return (
    <StatusLayout testId="accept-invite-page" controls={<PublicThemeToggle />}>
      {/* Contained here, a throw inside the card leaves the frame and its
          branding standing with a retry, instead of the route boundary. */}
      <SectionErrorBoundary
        title={t(AUTH_KEYS.invite.failed.title)}
        testId={ACCEPT_INVITE_TEST_IDS.cardError}
      >
        <InviteCard
          view={view}
          preview={preview.data}
          pending={pending}
          actions={actions}
        />
      </SectionErrorBoundary>
    </StatusLayout>
  );
}
