# `pages/workspaces` — Workspace picker

Route: `/workspaces` (D10; the old `/organization` URL redirects here). Lists the signed-in user's organizations; selecting one enters
its shell, `/organization/$organizationSlug`, which opens on Automations. The `/` resolver
redirects here when the user has organizations but no (valid) last-used one, and when the
active workspace is personal — a personal workspace is not a destination, so the list and
"Create organization" are its way in. Spec: `docs/reference/routing-and-tenancy.md`.

**Invitations.** Above the list, the person's pending invitations
(`GET /users/me/membership-invitations`): the workspace, the roles, who invited them and the
expiry, each with **Accept** (no token needed — the signed-in owner of the invited, verified
email) and **Decline** (after a confirm; the inviter is told). An invited person with no workspace
lands here **before** onboarding — the resolver sends them — and reads "You're invited", with
"Create my own organization instead" as the way out. A member of another workspace lands here too
while an invitation is pending, or reaches it from the switcher's
"Invited" rows. Accepting a first workspace hands off to `/`: onboarding's profile steps for
someone who has not finished it (never the create-a-workspace step), else the workspace's Automations.
Someone who already had a workspace stays here ("You joined …"), so they can choose which workspace
opens at sign-in and which to open now.

**The workspace that opens at sign-in.** With two or more workspaces each
row carries a star before its chevron (`useSignInWorkspace`): it makes that workspace open at
sign-in, and on the default workspace — which also reads "Default" — goes back to the workspace used
last. A hint under the list says so. The row's link covers the whole row (`after:` layer); only
the star sits above it. A long workspace name wraps rather than being cut.

## Files

| File                         | Responsibility                                                                                                                                                                                                                                                                                                            |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workspaces.route.tsx`       | Route marker — exports `Component` rendering `WorkspacesPage`.                                                                                                                                                                                                                                                            |
| `workspaces.manifest.ts`     | Manifest — `kind: 'leaf'`, `children: []`, `permission: null` (bespoke guards in routeTree).                                                                                                                                                                                                                              |
| `WorkspacesPage.tsx`         | Picker UI — the signed-out canvas (`PublicFrame`) and its 360px card: the pending invitations, the organizations as All sections rows (tone tile, name, slug, "Default" on the workspace that opens at sign-in, its star; the active one is the current row) + the create drawer. Owns `data-testid="organization-page"`. |
| `components/InvitationList/` | The pending invitations: a row per invitation — workspace, roles · inviter, expiry, Accept / Decline (confirm) — and the accept / decline flow (`acceptInvitationAndOpenWorkspace`, `declineInvitation`).                                                                                                                 |

## Children

The manifest is `kind: 'leaf'` with `children: []` — the picker has no route children.
`src/app/routes/routeTree.tsx` mounts the picker and the `$organizationSlug` shell as
**siblings**; the on-disk nesting below mirrors the **URL tree**, not the route component
tree. The layout boundary is `@/pages/organization/$organizationSlug/OrganizationLayout.tsx`.

| Segment             | URL                               | Relationship                                                                                 |
| ------------------- | --------------------------------- | -------------------------------------------------------------------------------------------- |
| `$organizationSlug` | `/organization/$organizationSlug` | Sibling route in routeTree (disk nesting mirrors the URL tree, not the route component tree) |
