# Automations (`/organization/$organizationSlug/automations`)

The app's home (D69): the hero sentence, the problems strip, the control rail (status, health,
sort, search, New automation) and every automation of the current Instagram account as card
rows. Iteration `launch-2026-12-12-ntwn`, ledger row L24.

## Files

- `automations.route.tsx` — lazy `Component`.
- `automations.manifest.ts` — layout island, `automation:read`, nav section `automations`.
- `AutomationsPage.tsx` — data, URL search, confirms and the `<Outlet/>` for child sheets.
- `automations.search.ts` — `status`, `health`, `sort`, `q`, `trigger_type` (defaults absent).
- `automations.model.ts` — pure counts, filters, empty reasons and hero numbers.
- `automations.constants.ts` — i18n keys, test ids, timings (toggle lock 10s, stagger 40ms).
- `components/` — `AutomationRow`, `ControlRail`, `ProblemsBanner`, `AutomationsHero`.
- `shared/` — the family's API, wire contracts, errors, trigger catalog and hooks
  (`useAutomationStatusActions`; the current account is the shared `useChannelAccounts`), used by the child routes too.

## Data

`GET /app/automations?channel_account_id=` (all pages; status, health and search filter on the
client so the counts stay exact), `GET /app/health/problems?state=open`,
`GET /app/social/channel-accounts?channel=instagram`. Writes: go-live, pause (keep / cancel),
delete + Undo (restore, 7s), duplicate, failed-messages retry.

## Access

Every member reads. Create / update / delete follow `automation:*`; a viewer's write attempt
toasts "Viewers can look at automations…". Connect needs `channel-account:manage`.
