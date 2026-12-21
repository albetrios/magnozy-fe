# `pages/workspaces` — Choose a workspace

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

**The card (workspaces.md).** The full-bleed status frame (logo + theme toggle) holds one card:
"Choose a workspace", the invitations, a search over the names (trimmed, case-insensitive, on
every keystroke; focused on arrival), the rows and "Create workspace". A row is the 46px initials
tile in the workspace's `logo_color` (tilted −5° / 4° on alternate rows), the name (one line,
ellipsis), "{n} live automations" (D44), the role chip (shared `RoleChip`, D43) and, on a team
paused by magnozy-be (`status` SUSPENDED or ARCHIVED, through `toOrganizationStatus`), a "Paused" pill (#77). Picking a row
opens the workspace's Automations with "Opened {name}"; ArrowUp / ArrowDown move between rows.
The rows come from `GET /users/me/organizations` through this island's own fetch
(`workspaces.api.ts`), because the shared summary drops the colour, role and count; its cache key
sits under the shared list's key, so every invalidation of that list refreshes the cards.

**The workspace that opens at sign-in.** With two or more workspaces each
row carries a star before its chevron (`useSignInWorkspace`): it makes that workspace open at
sign-in, and on the default workspace goes back to the workspace used last. A hint under the list
says so. The row's link covers the whole row (`after:` layer); only the star sits above it.

## Files

| File                         | Responsibility                                                                                                                                                                                                   |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `workspaces.route.tsx`       | Route marker — exports `Component` rendering `WorkspacesPage`.                                                                                                                                                   |
| `workspaces.manifest.ts`     | Manifest — `kind: 'leaf'`, `children: []`, `permission: null` (bespoke guards in routeTree).                                                                                                                     |
| `workspaces.contracts.ts`    | Wire schema of a `GET /users/me/organizations` row as a card (logo colour, role, live automations, status → `paused`).                                                                                           |
| `workspaces.constants.ts`    | A workspace row's test ids (`WORKSPACES_TEST_IDS`).                                                                                                                                                              |
| `workspaces.api.ts`          | `fetchWorkspaceCards` — every page, rows without a slug left out.                                                                                                                                                |
| `workspaces-filter.ts`       | `filterWorkspaces` — the search match.                                                                                                                                                                           |
| `hooks/useWorkspaceCards/`   | The cards query (no toast; the list shows its own error card).                                                                                                                                                   |
| `components/WorkspaceRow/`   | One row: tile, name, live automations, role chip, "Paused" pill, star, chevron.                                                                                                                                  |
| `WorkspacesPage.tsx`         | The card on the status frame: title, invitations, search + rows (`WorkspaceList`, with loading, empty, no-match and error states), Create workspace (the create drawer). Owns `data-testid="organization-page"`. |
| `components/InvitationList/` | The pending invitations: a row per invitation — workspace, roles · inviter, expiry, Accept / Decline (confirm) — and the accept / decline flow (`acceptInvitationAndOpenWorkspace`, `declineInvitation`).        |

## Children

The manifest is `kind: 'leaf'` with `children: []` — the picker has no route children.
`src/app/routes/routeTree.tsx` mounts the picker and the `$organizationSlug` shell as
**siblings**; the on-disk nesting below mirrors the **URL tree**, not the route component
tree. The layout boundary is `@/pages/organization/$organizationSlug/OrganizationLayout.tsx`.

| Segment             | URL                               | Relationship                                                                                 |
| ------------------- | --------------------------------- | -------------------------------------------------------------------------------------------- |
| `$organizationSlug` | `/organization/$organizationSlug` | Sibling route in routeTree (disk nesting mirrors the URL tree, not the route component tree) |
