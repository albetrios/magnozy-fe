# `pages/organization/$organizationSlug/dashboard` — Dashboard

Route: `/organization/$organizationSlug/dashboard`. The organization's home: the
org index (`/organization/$organizationSlug`) and an unknown in-org path redirect
here. A placeholder empty state until the first product feature lands.

Guarded like every org leaf: `gatewayFromManifest` (session → module →
permission), then `requireOrgStatus`, so a suspended organization goes to
`suspended` instead.

## Files

| File                     | Responsibility                                                |
| ------------------------ | ------------------------------------------------------------- |
| `dashboard.route.tsx`    | Route marker — exports `Component` rendering `DashboardPage`. |
| `dashboard.manifest.ts`  | Manifest — `kind: 'leaf'`, no permission.                     |
| `dashboard.constants.ts` | Namespace, key paths and test ids.                            |
| `DashboardPage.tsx`      | The home's UI. Owns `data-testid="dashboard-page"`.           |
