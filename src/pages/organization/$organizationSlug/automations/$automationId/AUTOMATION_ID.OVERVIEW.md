# One automation (`/organization/$organizationSlug/automations/$automationId`)

Layout island with no page of its own (iteration `launch-2026-12-12-ntwn`, L26): its index
redirects to `edit`, the builder sheet over the automations list. The id `new` is a fresh,
unsaved draft (`edit?start=<picker row>`) until its first Save creates it.

## Files

- `automation-id.route.tsx` — lazy `Component`.
- `automation-id.manifest.ts` — layout, `automation:read`, child `edit`.
- `AutomationIdLayout.tsx` — the `<Outlet/>`.
