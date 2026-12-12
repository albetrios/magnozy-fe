# `pages/organization/$organizationSlug/forbidden` — No access

Route: `/organization/$organizationSlug/forbidden` (D10). Where a denied permission lands: the
RBAC guards still throw to `/unauthorized`, which is now a redirect route — the active
organization's forbidden page, or `/` when no organization is active. The page is the full-bleed
status layout in the no-access mood (`@/shared/components/StatusLayout/`), so it covers the org
shell. Leaf guard chain: the gateway only — never `requireOrgStatus` and never a permission, so
the page that explains a denial cannot itself be denied.

## Files

| File                    | Responsibility                                                        |
| ----------------------- | --------------------------------------------------------------------- |
| `forbidden.route.tsx`   | Route marker — exports `Component` rendering `ForbiddenPage`.         |
| `forbidden.manifest.ts` | Manifest — `kind: 'leaf'`, no permission.                             |
| `ForbiddenPage.tsx`     | The no-access mood: Sign out (single-flight) and Back to automations. |

## Test IDs

| ID                       | Surface                                      |
| ------------------------ | -------------------------------------------- |
| `forbidden-page`         | The status layout.                           |
| `status-noAccess`        | The mood block.                              |
| `forbidden-sign-out`     | Sign out — one revoke per press.             |
| `status-primary`         | Back to automations.                         |
| `forbidden-captcha-slot` | An escalated background Turnstile challenge. |
