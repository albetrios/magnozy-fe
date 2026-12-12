# `pages/organization/$organizationSlug/automations` — Automations (org home)

Route: `/organization/$organizationSlug/automations`. The organization's home (D69): the org
index (`/organization/<slug>`), the retired `dashboard` URL (which redirects here) and every way
into a workspace land on it. Leaf guard chain: `gatewayFromManifest(manifest)` then
`requireOrgStatus` (a paused organization goes to its `paused` leaf).

**Placeholder.** The body is an empty state until the Automations list is built in its own
ledger row; that build replaces `AutomationsPage.tsx` and registers an `automations` i18n
namespace (the placeholder borrows `dashboard`'s `automations.*` keys).

## Files

| File                       | Responsibility                                                                 |
| -------------------------- | ------------------------------------------------------------------------------ |
| `automations.route.tsx`    | Route marker — exports `Component` rendering `AutomationsPage`.                |
| `automations.manifest.ts`  | Manifest — `kind: 'leaf'`, no permission, the section bar's `automations` nav. |
| `automations.constants.ts` | Namespace, keys and test ids.                                                  |
| `AutomationsPage.tsx`      | The placeholder page. Owns `data-testid="automations-page"`.                   |
