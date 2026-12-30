# `pages/organization/$organizationSlug` — Org-scoped shell

Route: `/organization/$organizationSlug` (layout — no UI of its own at the bare path; children
render inside the shared AppLayout). **The URL is the single source of truth for
organization context**: the routeTree `beforeLoad` chain validates the param, confirms
membership, syncs the derived `useOrganizationStore`, and refetches per-organization
permissions on change. Spec: `docs/reference/routing-and-tenancy.md`.

## Files

| File                                    | Responsibility                                                                                  |
| --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `organization-slug.route.tsx`           | Route marker — exports `Component` rendering `OrganizationLayout`.                              |
| `organization-slug.manifest.ts`         | Manifest — `kind: 'layout'`, children `automations`, `paused` and `forbidden`.                  |
| `OrganizationLayout.tsx`                | Thin wrapper mounting the shared AppLayout (the section bar header + `Outlet`).                 |
| `shared/tag-tones.ts`                   | Family-shared tag colours (D121): one tag, one tone in audience, inbox and broadcasts.          |
| `shared/components/RefreshPostsButton/` | The one way to Instagram's newest posts: beside the post picker and the audience's post choice. |

## Guard chain (routeTree `beforeLoad`)

Shell: preload bail-out → `requireAuth` → `requireTeamDeployment` →
`requireProvisionedWorkspace` → `resolveActiveOrg` (URL → store context sync;
malformed/unknown/non-member → 404; a refused switch into a team the person's own list
marks paused → the shell's error component renders the paused page, without "Open billing").
Leaves then run `requireOrgStatus` (suspended → `paused/`) followed by
`gatewayFromManifest(manifest)` (session → module → permission) — status first, so a paused
team's Owner, who keeps only `organization:read` / `update`, lands on the paused page, not the
no-access one; the `paused` leaf runs the gateway but intentionally skips `requireOrgStatus`, so the
blocked state renders without a redirect loop. The `forbidden` leaf runs the gateway only. See `app/guards/GUARDS.OVERVIEW.md`.

## Children (direct nesting — no sub-pages bucket)

| Segment       | URL                                           | Island       |
| ------------- | --------------------------------------------- | ------------ |
| `automations` | `/organization/$organizationSlug/automations` | automations/ |
| `paused`      | `/organization/$organizationSlug/paused`      | paused/      |
| `forbidden`   | `/organization/$organizationSlug/forbidden`   | forbidden/   |

Renamed URLs (D10, D69) answer with a redirect and have no island: `suspended` → `paused`,
`dashboard` → `automations`.

## Organization home

The org index (`/organization/<slug>`) runs `requireOrgStatus` (a suspended organization goes
to `paused/`), then redirects to Automations (D69). An unknown in-org path renders the 404 in place
(the status layout over the shell; the URL stays — D48). Automations is a placeholder for now (see
`automations/AUTOMATIONS.OVERVIEW.md`); Settings is a hash modal over any page, not a route.
