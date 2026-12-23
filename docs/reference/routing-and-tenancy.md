# Routing & Tenancy — spec

**Status: ratified AND implemented 2026-06-11** (phases 0–2: rename sweep, URL-based tenancy +
guards + picker/shell/suspended islands, hash settings modal). Phase 3 — domain islands
(billing, reports and further domain pages) — is product work scaffolded against these rules
when requirements land. `agent-os/rules/fe-file-structure.mdc` and CLAUDE.md reflect this spec.

---

## 1. Vocabulary — full words only

| Context                                    | Term                                                                                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URLs, folders, components, prose           | `organization` (never `org`, `tenant`; the UI copy says "workspace")                                                                                                      |
| Route param                                | `$organizationSlug` / `params.organizationSlug` (never `orgId`)                                                                                                           |
| Public ID prefix (wire data, Stripe-style) | `org_` — compact prefixes are data format, not names (`org_8fK2x`, `inv_…`, `usr_…`)                                                                                      |
| Infra layer term                           | `tenancy` is allowed **only** as the infrastructure module name (`shared/tenancy/`) — it is the industry term for the mechanism; everything user-facing says organization |

All identifiers use full words: `organizationId`, `OrganizationPublicId`, `useOrganizationStore`.
Public ID suffixes must be **random** (`org_8fK2x`), never sequential (a counting id leaks a
tenant's record volume). Internal DB ids never appear in URLs.

## 2. URL scheme

```text
/workspaces                                                      the workspace picker (`/organization` redirects here)
/organization/$organizationSlug                                   the organization's home → redirects to …/automations
/organization/$organizationSlug/automations                       Automations (+ create, $automationId, $automationId/edit)
/organization/$organizationSlug/connect                           Connect
/organization/$organizationSlug/inbox                             Inbox (+ $conversationId)
/organization/$organizationSlug/audience                          Audience (+ $contactId)
/organization/$organizationSlug/broadcasts                        Broadcasts (+ create, $broadcastId, $broadcastId/edit)
/organization/$organizationSlug/forbidden                         the no-access page (`/unauthorized` resolves here)
/organization/$organizationSlug/paused                            blocked-state page (status guard target; the old `suspended` URL redirects here)
```

- **Do not use:** `/o/…`, `/org/…`, `/app/…`, session-based organization, query-param organization.
- **Canonical-URL rule:** every resource has exactly one detail URL. A detail page nests under
  its owning resource's list, or is a dialog route over the page it opens from. Never add a
  second detail URL for the same resource.
- **`/` (root):** a resolver route — reads `me/context` and redirects. **Invitations first:**
  someone with pending invitations (`GET /users/me/membership-invitations`) and no organization
  to enter → the `/workspaces` picker, which lists them with Accept / Decline — never the
  onboarding whose team-only finish would create a second, empty organization. A member of an
  organization with an invitation pending lands on the picker too, once onboarded: they accept
  or decline it there, and star the organization that opens at sign-in. With one organization
  and nothing pending the picker never shows. Only `/` decides that — an organization's own URL
  is never held up by an invitation. **Then onboarding:** a not-yet-onboarded user
  (`!user.onboarding_completed`) → `/onboarding` in every deployment mode (even personal, whose
  org is auto-provisioned); after an accept the wizard asks only for the profile. Once
  onboarded: an active TEAM → `/organization/$organizationSlug` (the organization's home, which
  redirects to Automations), else the `/workspaces` picker. Personal workspaces have no
  team organization, so a PERSONAL active org lands on the picker too: its list and "Create
  organization" lead into one. Which org is active after a sign-in is magnozy-be's login
  default: the organization the person pinned (Settings › Account, or the account menu's
  "Opens at sign-in"), else the one they last switched to (every
  `/auth/switch-to-organization` remembers it), else their newest, and the personal workspace
  only when they have no other — so a returning member lands in their organization, not on
  the picker. `/` keeps no UI.
- **Short links of older emails:** magnozy-be's emails once linked `/health`, `/inbox/<id>`,
  `/billing`, … without the team. The root no-match route opens those paths in the workspace `/`
  resolves (`shared/tenancy/short-links.ts`, the one table the bell reads too), after signing in;
  a pending invitation does not hold them up, as it never holds up an organization's own URL.
  Every other unknown path stays the 404 — `/health/anything` included.
- Auth islands (`/login`, `/mfa`, `/callback`, …), `/onboarding`, `/accept-invite/$invitationId`
  stay top-level, unchanged.

## 3. Pages tree (mirrors URLs, direct nesting)

`sub-pages/` is **retired** when this lands: children nest directly, because the URL has no
"sub-pages" segment and the mirror must be literal. "Everything between two `*.route.tsx` files
belongs to the parent" still holds.

> **Built today:** `automations/`, `connect/`, `inbox/`, `audience/`, `broadcasts/`, `forbidden/`
> and `paused/` exist under `$organizationSlug/`; the picker is `pages/workspaces/`. The
> `members/`, `billing/` and `reports/` islands below are **shapes** (planned, not on disk) —
> scaffold them against these rules when requirements land.

```text
src/pages/
├── login/ … callback/ … callback-error/      (auth-shell islands)
├── onboarding/        invite/
├── workspaces/                                  ← /workspaces (the picker)
└── organization/
    └── $organizationSlug/
        ├── ORGANIZATION_SLUG.OVERVIEW.md
        ├── organization-slug.route.tsx            ← layout boundary; org guards in beforeLoad/loader
        ├── organization-slug.manifest.ts              kind: 'layout', children: [...]
        ├── OrganizationLayout.tsx               shell UI + <Outlet />
        ├── automations/                         the organization's home (create/, $automationId/edit/)
        ├── connect/  inbox/  audience/  broadcasts/   the other rooms (detail routes nest inside)
        ├── forbidden/                           the no-access page
        ├── members/                             shape: a list page with a detail dialog route
        │   ├── MEMBERS.OVERVIEW.md
        │   ├── members.route.tsx  members.manifest.ts  MembersPage.tsx
        │   ├── create/                          dialog route (renders null; the page opens the drawer)
        │   └── $memberId/
        │       ├── MEMBER_ID.OVERVIEW.md
        │       └── member-id.route.tsx  member-id.manifest.ts  MemberDetailPage.tsx
        ├── billing/
        │   ├── BILLING.OVERVIEW.md
        │   ├── billing.route.tsx  billing.manifest.ts  BillingLayout.tsx
        │   └── invoices/
        │       ├── INVOICES.OVERVIEW.md
        │       ├── invoices.route.tsx  invoices.manifest.ts  InvoicesPage.tsx
        │       └── $invoiceId/
        │           ├── INVOICE_ID.OVERVIEW.md
        │           ├── invoice-id.route.tsx  invoice-id.manifest.ts  InvoiceDetailPage.tsx
        ├── reports/                             4-file island
        └── paused/                              4-file island (status-guard target)
```

### Naming rules (validator-enforced)

1. **Prefix = directory name.** `members/` → `members.route.tsx`, `MEMBERS.OVERVIEW.md`.
2. **`$param` folders strip the `$` and kebab-case the param**: `$organizationSlug/` →
   `organization-slug.route.tsx`, `organization-slug.manifest.ts`, `ORGANIZATION_SLUG.OVERVIEW.md`.
   The filename is mechanically derivable from the URL; param names are full words, so derived
   names are too. The UI file alone stays human-named (`MemberDetailPage.tsx`,
   `OrganizationLayout.tsx`) — the validator only requires `*Page.tsx | *Layout.tsx`.
3. **Reserved segment names:** `components`, `hooks`, `forms`, `dialogs`, `store`, `__tests__`
   can never be URL segments / route folders, and a folder with one of those names never contains
   a `*.route.tsx`.
4. **Duplicate prefixes** are allowed only when the same URL segment legitimately repeats at
   different depths (the `create/` dialog routes under several pages). The validator reports them as a notice —
   the full path disambiguates. Avoidable collisions (parent/child like
   `organization`/`organization-id`) are designed out by rule 2.
5. **Every URL folder keeps the same 4-file contract** — `<prefix>.route.tsx`, `<prefix>.manifest.ts`,
   `<Page>Page.tsx | <Page>Layout.tsx`, `<PREFIX>.OVERVIEW.md` — plus optional page-prefixed
   role files (`<prefix>.api.ts`, `<prefix>.contracts.ts`, `<prefix>.search.ts`, `<prefix>.fixtures.ts`)
   and unit folders. **There is no `*.layout.tsx` role file**: checks live in `beforeLoad`/`loader`
   inside `<prefix>.route.tsx`; shared section UI is the island's `<Page>Layout.tsx`
   (`kind: 'layout'` in the manifest).
6. **Promotion ladder:** one page → inside the page; the page + its OWN nested children →
   `pages/<parent>/shared/` (family-shared; importable only down that subtree); different
   families or any `src/shared` component → root `src/shared/`. `shared` is a reserved URL
   segment.
7. **No `features/` layer.** Cross-island domain code lives in `shared/` (`shared/api/`,
   `shared/tenancy/`); introduce a new layer only with explicit import rules if cross-island
   domain UI actually emerges.

## 4. Organization context — URL is the single source of truth

- Inside `/organization/$organizationSlug/*`, **`params.organizationSlug` is canonical**.
- `useOrganizationStore` is a **derived cache synced from the route** —
  never the other way around. The `/` resolver picks its redirect target from me/context
  (the active organization); a subdomain, when present, only seeds a boot-time store
  fallback (`resolveOrganizationFromSubdomain`). localStorage plays no role in organization
  context.
- Multi-tab correctness follows automatically: each tab's URL carries its own organization.
- **Permissions are per-organization**: the `$organizationSlug` boundary refetches
  memberships/permissions whenever the param changes (today's once-if-empty bootstrap is not
  enough — switching organizations must invalidate).

## 5. Guards — composable `beforeLoad`/`loader` functions

`src/app/guards/` exports **functions** (`.ts`), not wrapper components (component guards cause
render-then-redirect flicker). Thin components like the existing `RBACGuard` remain only for
in-page gating.

Implemented chain for `/organization/acme/…` (shell guards on `$organizationSlug`, then leaf guards):

1. `requireAuth` (`core/rbac/guards.ts`) — logged in? → else redirect `/login` (carry `returnTo`)
2. `requireTeamDeployment` + `requireProvisionedWorkspace` (`app/guards/org-gates.ts`) — deployment
   mode allows the team space and the workspace is provisioned
3. `resolveActiveOrg` / `requireOrganizationContext` (`app/guards/route-guards.ts`) — slug is
   well-formed; user is a member; switch-on-navigation syncs context → else **404** (don't leak existence).
   The switch lands **before** the store names the organization — every org-scoped query key reads
   it, so a store written first fetched the new organization's keys with the old organization's token; a failed
   or superseded switch leaves the store where it was (a superseded one 404s)
   Membership is read from the cached list, so a membership revoked since can still pass it; the
   switch then gets magnozy-be's 403, which the guard answers with the same **404**, replacing the
   stale list with a fresh one (a 403 with reason `mfa_required` is not a membership answer and propagates: the
   route's error boundary shows the workspace's 2FA rule, opens Settings → Security to set it up
   and opens the workspace again once it is on — or, with 2FA already on, signs in again with it).
   magnozy-be refuses a member's switch into a **paused** team (SUSPENDED, or ARCHIVED, which it
   closes alike) with the same reason-less 403: when the person's own list, fetched afresh, marks
   the team either way (`toOrganizationStatus`, the one mapper the guard, the store and the
   workspace list share), the guard throws `ORGANIZATION_PAUSED` instead of the 404, and the shell's error component
   renders the paused page — without "Open billing", because the switch never landed and the
   permissions loaded are still the previous team's. The cached list is served as-is for the whole
   session, so a team paused since it was fetched still reads active there: the status the guard
   stores is the one me/context reports once it names the team, the list's only otherwise
4. `requireOrgStatus` (`app/guards/org-gates.ts` → `requireActiveOrganization`) — runs **first** on
   the leaf, before the gateway: active / subscription valid → else `…/paused` (which runs the
   inverse, `requireSuspendedOrgStatus`, so neither can loop). Status before permission: a paused
   team's Owner holds only `organization:read` / `update`, so a permission check first answered
   them with the no-access page instead of the paused one
5. `gatewayFromManifest(manifest)` (`core/security/gateway.ts`) — on the **leaf** route, after the
   status guard: session → module (`requireModuleGate`) → permission (`requirePermissionGate`,
   `manifest.permission`) → else **403** `/unauthorized`
6. **Resource scope is NOT a frontend guard** — the route loader's data fetch _is_ the check:
   the API returns the resource scoped to the organization (and parent resource), and a
   standardized error mapping turns API 404/403 into the NotFound/Unauthorized islands.
   One fetch, no guard-then-fetch waterfall. A 403 that questions the access itself
   (`missing_permission`, `not_a_member`) also makes the tab re-read me/context and the membership
   list. So does time: me/context is read each minute while the tab is visible and when it is shown
   again, and any fresh answer counts (Round 3 bug 35). When the permissions changed, the store follows
   and the guards run again; that organization's cache is dropped when a permission was lost, and read
   again behind what is shown when some were only gained (`shared/tenancy/organization-access.ts`).

Frontend guards are UX only; the backend/RLS enforces authority.

## 6. Tenancy module — `src/shared/tenancy/` (not core)

`core/` stays the app-state-free kernel (`fe-file-structure.mdc` rule). Tenancy needs the Zustand
store, organization APIs, and storage — so it lives in `shared/`, exactly like `shared/auth/`:

```text
src/shared/tenancy/
├── TENANCY.OVERVIEW.md            (+ FLOWS / PATTERNS / POLICIES docs)
├── organization-context.ts        read canonical organization from route → sync store
├── organization-resolver.ts       "/" resolver logic (me/context → invitations → onboarding → my-organizations)
├── organization-membership.ts     membership + per-organization permission loading
├── short-links.ts                 the short links of older emails (`/inbox/<id>`) → their page in the team
├── deployment-mode.ts             personal/team deployment-mode model (two flags → three modes)
├── me-context.ts                  GET /auth/me/context schema + query
├── session-context.ts             session hydrate/invalidate
├── switch.ts                      /auth/switch-to-organization (token re-mint, generation guard)
├── tenancy-service.ts             (moved from shared/api/)
├── my-organizations.ts            (moved from shared/api/my-orgs.ts)
├── my-invitations.ts              the person's pending invitations + decline
└── accept-invitation.ts           accept (link token or none) → switch → refresh
```

Slug parsing lives in `lib/routes/params.ts` (`parseOrganizationSlugParam`), not in this module;
contracts are colocated per file (there is no `tenancy-contracts.ts`).

## 7. Settings — one global drawer, hash-based

Hash state (`#settings/<scope>/<section>`) replaces the current `/settings/*` chrome routes,
because the Settings drawer must overlay **any** page — including deep organization URLs —
without unmounting it (a path change re-runs route matching; a hash change does not).
Copy-link reproduces page + drawer, refresh survives, back/Esc closes.

**Closing stays on the page.** × and Esc go Back only when the entry before is this same
page (path + search) without Settings — what an in-app opener leaves, since it pushes the
hash onto the page it is on. A pasted link, a bookmark or an entry from before a reload has
something else (or nothing this tab saw) before it, so closing clears the hash in place
instead. Each entry is recorded by TanStack's `__TSR_index` (`settings-return.ts`, in the
Settings chunk, off the first paint): the root-mounted `SettingsModalLazy`'s warm-up starts the
record on the router history as soon as that chunk is in, while the startup splash still holds;
when that warm-up failed and the overlay's Retry loaded the chunk, the modal's own mount starts it.

**The UI is a drawer** — the shared `RecordDrawer` at 1040px from `md`
(`min(1040px, 100vw − 56px)`), the full screen below, where the section switch (the
`Picker`) stands in for the rail. Its header reads "Settings" under the floating ×; there is no
footer, because every section saves itself. The forms Settings opens — API key, webhook,
delivery history, two-factor setup, passkey, step-up, new role, invite — stack on it as child
drawers whose Back returns to Settings. The unit keeps its name (`SettingsModal`,
`SettingsModalLazy`) and its `settings-modal` test id.

```text
#settings/account/{profile|account|security|notifications|sessions|billing|integrations}
#settings/organization/{general|members|roles}
```

(Source of truth: `settings-sections.ts`. Billing and Integrations are **account** sections.
Both used to live under `organization/`, so `parseSettingsHash` carries a legacy remap: an
`#settings/organization/billing` or `#settings/organization/integrations` hash lands on its
Account equivalent rather than the default, and old bookmarks keep working. Any other
unknown section falls back to `account/profile`. Integrations manages the active workspace's API keys, and lives under
Account so a personal workspace can reach it without an "Organization" group appearing
there — a personal workspace has no organization sections at all. It still requires
`api-key:read`, and its webhooks half is TEAM-only. Appearance is not a settings section: it
is the separate `AppearanceDialog` on the root route.)

- Invalid hash → fall back to `#settings/account/profile` (or close). The fallback is
  **written back to the URL**, so it is only decided once the drawer has both answers:
  me/context (which sections exist) **and** the permission set (`useAccessResolved()`).
  Entering an organization clears the store's permissions a beat before the real set
  lands, and an empty _unresolved_ list means "not known yet" — reading it as "not allowed"
  rewrote a valid organization deep link to `account/profile` for good. If me/context settled
  without data there is nothing to derive permissions from, and the drawer does not wait.
- **Same-route navigation must state the hash.** The router resolves an _omitted_ `hash` to
  none, so `navigate({ to: '.', search, replace: true })` also closes this drawer. Use
  `hash: true` (keep) or `hash: ''` (clear on purpose) — ESLint rejects a same-route
  `navigate()` with neither. Stripe's return params are cleared through
  `stripeReturnCleanupNavigation()` (`lib/billing/stripe-return.ts`).
- Organization scope requires organization context + permission (`settings-permissions.ts`,
  reusing `core/rbac` policies — never forked); outside an organization → "Select organization
  first" / redirect to `/organization`.
- **Route guards never see hashes** — all gating lives inside the drawer.
- **Analytics are hash-blind** — fire an explicit PostHog event on open/section change.
- Lives in `src/shared/components/SettingsModal/`, with `settings-hash-grammar.ts`
  (the **dependency-free** hash grammar — `settingsHash` / `isSettingsHash` etc. — kept
  free of runtime imports so entry-resident shell callers don't drag the section registry
  onto first paint) + `settings-hash.ts` (registry-dependent `parseSettingsHash`) +
  `settings-sections.ts` + `settings-permissions.ts`, and panels as **flat files** under
  `account/` + `organization/` (the one sanctioned cohesive flat group —
  exempt from folder-per-unit; see fe-file-structure.mdc).
- **One head row per section.** Every panel draws `SettingsSectionHeader` (`SettingsPanelShell.tsx`)
  with its section, and so does the drawer's stand-in while that panel's code loads: the title, sub
  line and meta come from `SETTINGS_SECTION_HEADING_KEYS`, so the header the user sees first is the
  one that stays. Integrations' sub line follows `INTEGRATIONS_WEBHOOKS_CHECK`, the same check that
  shows its webhooks; Profile's pill opens on the signed-in profile and then follows the form.
- **Migration:** delete the 8 inline `/settings/*` routes in `routeTree.tsx`; update the
  "Chrome routes" section in `fe-file-structure.mdc` to describe hash-modal chrome.
- **Escape hatch:** members / roles / billing / integrations may later be promoted to real pages
  (they are table-heavy admin surfaces — expect it). When promoted, keep a
  `#settings/organization/members` → path redirect shim so old links survive.
- **Organization sections** — `general`, `members` and `roles`, TEAM workspaces only; each
  needs organization context plus its section permission (`settings-permissions.ts`).

## 8. IDs and route params

- Branded public-ID types in `core/types/branded.ts` (pure) — `OrganizationPublicId`,
  `InvoicePublicId`, `UserPublicId`.
- Route params are validated **at the loader boundary** with Zod schemas
  (`lib/routes/params.ts`): malformed param → 404 immediately, before any fetch.

## 9. Route builders — `src/lib/routes/`

```text
src/lib/routes/
├── params.ts        Zod param schemas + parsers (incl. parseOrganizationSlugParam)
├── builders.ts      organizationHome(organizationSlug), … (path constants live here — no paths.ts)
├── page-head.ts     manifestHead(manifest) → document title
├── page-manifest.ts manifest types/helpers
└── index.ts         re-exports builders.ts only
```

Builders return **`{ to, params }` objects consumed by TanStack's typed `Link`/`navigate`** —
not hand-built strings — so the router's type safety stays intact. Raw-string variants only
where the router isn't available (e2e helpers). No hand-built route strings anywhere in app code.
`builders.ts` and the `index.ts` barrel hold the organization-level builders only: the guards,
the resolver and `routeTree.tsx` import them, so they ride the entry chunk. A page that only some loads open keeps its
builders in a module of its own (`<page>-builders.ts`), imported by path, and loads with the code
that navigates there.

**Organization route plumbing.** The org index (`/organization/<slug>`) redirects to
Automations (`organizationAutomations`; a paused organization goes to its blocked state instead),
and so does the old `…/dashboard` URL. An unknown path under it renders the 404 in place and keeps
the URL (D48). An unknown organization
slug keeps the platform's 404 (identical for an unknown and a non-member slug, so existence
never leaks).

**The primary nav is manifest-driven.** A route the nav lists carries its manifest as
`staticData: { manifest }` in `routeTree.tsx`, and the manifest's `nav` field says how it shows.
`useAppNav()` (`shared/hooks/useAppNav/`) reads those routes off the tree — so shared code never
imports a page — keeps the entries whose module the deployment enables, then filters by the
manifest's platform permission. Every shell's nav and the ⌘K "Go to" group draw the same list;
each entry links to its route's own path with `organizationSlug` as the only param.

## 10. Rename inventory (full-name sweep over existing code)

Executed as phase 0 of the epic:

| Today                                                         | Becomes                                                                                   |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `useOrganizationStore` (`shared/store/useOrganizationStore/`) | `useOrganizationStore` (+ eslint runtime-trio config + `fe-file-structure.mdc` trio text) |
| `OrgPermission` (`core/types/permissions.ts`)                 | `OrganizationPermission`                                                                  |
| `shared/api/my-orgs.ts`                                       | `shared/tenancy/my-organizations.ts`                                                      |
| `OrgSwitcher` (`shared/components/`)                          | `OrganizationSwitcher`                                                                    |
| `TENANT.*` constants                                          | `ORGANIZATION.*` constants                                                                |
| Settings section id `org-general`                             | scope `organization`, section `general`                                                   |

## 11. Phased migration

0. **Rename sweep** (table above) — mechanical, independently verifiable.
1. **Tenancy + URL**: `shared/tenancy/`, `/` resolver, guard functions, `/organization` picker,
   `$organizationSlug` layout island, move dashboard under it, update e2e + every `navigate({ to: '/' })`.
2. **Settings**: hash modal replaces `/settings/*` chrome routes.
3. **Domain islands**: billing / reports and further pages (product work, scaffolded by
   the fe-page-scaffolding skill under the rules above).

## 12. Decision summary

| Decision             | Choice                                                                                    |
| -------------------- | ----------------------------------------------------------------------------------------- |
| Organization URL     | `/organization/$organizationSlug/…`, public IDs only                                      |
| Param naming         | full words: `$organizationSlug`, `$memberId`, `$invoiceId`                                |
| Pages layout         | mirrors URLs; `$param` folders; direct nesting (no `sub-pages/`)                          |
| `$param` file naming | strip `$`, kebab-case: `organization-slug.route.tsx`, `ORGANIZATION_SLUG.OVERVIEW.md`     |
| Per-island contract  | 4 files + optional prefixed role files; no `*.layout.tsx`                                 |
| Settings             | one global drawer, `#settings/<scope>/<section>`, in `shared/components/SettingsModal/`   |
| Tenancy              | `src/shared/tenancy/` (kernel stays pure); URL is the source of truth                     |
| Guards               | composable `beforeLoad` chain; resource scope = loader fetch + error mapping              |
| Route strings        | `lib/routes/` builders returning `{ to, params }`                                         |
| Not used             | `/o`, `/org`, `/app`, session/query-param organization, settings pages, `features/` layer |
