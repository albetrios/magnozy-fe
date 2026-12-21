# `pages/organization/$organizationSlug/paused` — Paused workspace

Route: `/organization/$organizationSlug/paused` (D10; the old `suspended` URL redirects here). Blocked state rendered when
`requireActiveOrganization` finds the organization suspended / subscription lapsed
(workspace-paused.md): the full-bleed status layout in the paused mood, with "Switch workspace"
(`/workspaces`) as the way out — "Back to automations" would land on this same workspace —
"Contact support" (a `mailto:` to the support address, D46; hidden until `VITE_SUPPORT_EMAIL`
is wired) and, for someone holding `subscription:manage`, "Open billing" (the Settings modal's
billing section, D47).

The organization shell renders it too, as its error screen, when the server refuses a member's
switch into a team their own list marks paused (`ORGANIZATION_PAUSED`, #77). That page gets
`canBill={false}`: the switch never landed, so the permissions loaded are still the previous
team's, and "Open billing" stays hidden whatever they say.

Guarded by `requireSuspendedOrgStatus`, the inverse of the guard that sends users
here: an organization that is **not** suspended is redirected to its home
rather than shown this page. The route stays outside `requireOrgStatus` so a
suspended organization can render without looping, and the inverse guard keeps
that exemption from meaning "unguarded in both directions".

## Files

| File                  | Responsibility                                                               |
| --------------------- | ---------------------------------------------------------------------------- |
| `paused.route.tsx`    | Route marker — exports `Component` rendering `PausedPage` (props forwarded). |
| `paused.manifest.ts`  | Manifest — `kind: 'leaf'`, no permission.                                    |
| `paused.constants.ts` | The support address (D46) and the test ids.                                  |
| `PausedPage.tsx`      | Blocked-state UI. Owns `data-testid="suspended-page"`.                       |
