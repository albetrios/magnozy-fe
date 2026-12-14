# `pages/invite` — Workspace invitation

Route: `/invite/$invitationId?token=` (D10; the old `/accept-invite/$invitationId` URL redirects
here with its token). Reached from an invite email link. **Public** (workspace-invitation.md):
the route only waits for the auth boot (`awaitAuthBootstrap`) so the preview carries the bearer
when there is one; a guest sees the card's "Sign in to continue" state instead of a bounce. The
page renders the full-bleed `StatusLayout` frame (logo + theme toggle) on the root route.

## Files

| File                          | Responsibility                                                                                                                                                                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `invite.route.tsx`            | Route marker — exports `Component` rendering `InvitePage`.                                                                                                                                                                          |
| `invite.manifest.ts`          | Page manifest (`path: '/invite/$invitationId'`, `testId`, `kind: leaf`, no permission).                                                                                                                                             |
| `invite.search.ts`            | `validateSearch` — the optional `token`.                                                                                                                                                                                            |
| `invite.contracts.ts`         | Wire schema of `POST /tenancy/membership-invitations/:id/preview` (state, organization name, role name, inviter first name, `signed_in`, `email_matches`) and the page's `InvitationPreview`.                                       |
| `invite.api.ts`               | `fetchInvitationPreview(id, token)` — the token in the body, `skip401`.                                                                                                                                                             |
| `invite-view.ts`              | `inviteViewOf` — the card's content from the preview (valid · accepted · expired · revoked · wrong account · signed out · failed; a 404, a malformed id (400) or a missing token reads as revoked).                                 |
| `hooks/useInvitationPreview/` | The preview query (no toast, no retry on 404; the token stays out of the cache key).                                                                                                                                                |
| `components/InviteCard/`      | The one card with seven contents (loading, valid with avatars + role chip + Accept/Decline, and the resolved states with one action each). The role chip is the shared `@/shared/components/RoleChip/RoleChip.tsx` (D43 colours).   |
| `InvitePage.tsx`              | Orchestrates: reads the token once (scrubbed from the URL; or the one stashed in this tab), runs Accept / Decline single-flight, signs a wrong account out, sends a guest to sign in with the token stashed, retries a failed read. |

## Flow

1. Read `invitationId` and the single-use `?token=` — or, back from signing in, the token stashed
   for this invitation (E-5: the token never rides in a redirect URL).
2. Preview the invitation and show its state. Nothing is written until the person chooses.
3. **Accept** → `acceptInvitationAndOpenWorkspace` (accept, switch, refresh) → the workspace's
   home (Automations) with "You joined {workspace} as {role}". A switch that fails after a real
   join is reported, warned about, and handed to `/` — never `/login` (INV-1).
4. **Decline** → `declineInvitation` → `/login` with "Invitation declined".
5. A failed write toasts the mapped error and re-reads the preview, so the card switches to the
   matching state.
6. **Accepted** → "Go to workspace" opens `/organization/<slug>` from the preview's `organization.slug` (B14); without one it hands off to `/`.
   **Wrong account** → `logout()` (to `/login`). **Signed out** → `/login?redirect=/invite/<id>`.

## Gotcha — the `aliveRef` is set on every mount

Writes are long awaits; `aliveRef` stops a finished one from navigating or setting state after
the user has left (INV-2). Its effect sets it to `true` as well as clearing it: a ref survives
React's Strict Mode remount, so a cleanup that only writes `false` would strand the page.

## Test ids

| Test id                    | Surface                                                |
| -------------------------- | ------------------------------------------------------ |
| `accept-invite-page`       | Page frame.                                            |
| `accept-invite-card`       | The card (`data-view` names its content).              |
| `accept-invite-loading`    | Spinner while the invitation is read.                  |
| `accept-invite-title`      | The card's `h1`.                                       |
| `accept-invite-role`       | Role chip (valid).                                     |
| `accept-invite-primary`    | The state's primary action (Accept on a valid invite). |
| `accept-invite-decline`    | Decline (valid).                                       |
| `accept-invite-card-error` | `SectionErrorBoundary` fallback when the card throws.  |
