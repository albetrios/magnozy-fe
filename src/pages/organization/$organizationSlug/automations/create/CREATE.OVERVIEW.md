# New automation (`/organization/$organizationSlug/automations/create`)

The start picker (iteration `launch-2026-12-12-ntwn`, ledger row L25) as a 900px bottom sheet
over the automations list: seven places (keys 1–7), ready-made and from-scratch rows, and a
search over every way to start. "New follower" is hidden (D11: magnozy-be has no such trigger).

## Files

- `create.route.tsx` — lazy `Component`; routeTree marks the route `dialog: true`.
- `create.manifest.ts` — leaf, `automation:create`.
- `CreatePage.tsx` — opens the family's `StartPicker`; close → the list, pick → the builder on
  `ORG/automations/new/edit?start=<row id>` (nothing is saved until the first Save).

The sheet itself is family-shared (`../shared/components/StartPicker/`) because the builder's
"Change" opens it in switch mode.
