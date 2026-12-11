# Routes & UI — What’s Live and What We Use

Reference for **which frontend routes are live** (and which backend APIs they use) and **how the UI is built** (component library and primitives).

**Auth flows:** unified login + sign-up on `/login` (no separate register UX). Full matrix: [unified-auth-flows.md](./unified-auth-flows.md). BE requirement: [unified-auth-otp-requirement.md](../getting-started/requirements/unified-auth-otp-requirement.md).

---

## Live frontend routes

All routes are defined in `src/app/routes/routeTree.tsx` and are lazy-loaded. Below: path, purpose, and backend APIs used.

| Path                                           | Purpose                                                                                                                                                                                                                                                             | Backend APIs used                                                                                                                            |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| **Public (no auth)**                           |                                                                                                                                                                                                                                                                     |                                                                                                                                              |
| `/login`                                       | **Unified login + sign-up** — email sign-in code (default), OAuth, passkey; backend auto-signs up unknown identifiers                                                                                                                                               | `EMAIL_CODE_SEND`, `EMAIL_CODE_LOGIN`, OAuth, WebAuthn — see [unified-auth-flows.md](./unified-auth-flows.md)                                |
| `/mfa`                                         | MFA (TOTP) verification                                                                                                                                                                                                                                             | `POST /auth/mfa/login`, `GET /users/me`                                                                                                      |
| `/callback/$provider`                          | OAuth callback (token exchange + redirect)                                                                                                                                                                                                                          | token exchange against auth service                                                                                                          |
| `/unauthorized`                                | 403-style page                                                                                                                                                                                                                                                      | —                                                                                                                                            |
| **Protected (auth required)**                  |                                                                                                                                                                                                                                                                     |                                                                                                                                              |
| `/`                                            | Resolver — no UI: not onboarded → `/onboarding`; active TEAM org → `/organization/$organizationSlug` (its index redirects to the Dashboard); else (no or a PERSONAL active org) the `/organization` picker                                                          | `GET /auth/me/context`                                                                                                                       |
| `/onboarding`                                  | Post-signup wizard (welcome → your name → workspace name → done) → the new organization's Dashboard                                                                                                                                                                 | `POST /api/v1/tenancy/organizations`, `PATCH /users/me`, `POST /users/me/onboarding/complete`                                                |
| `/accept-invite/$invitationId`                 | Accept membership invite — reached from an invite email but **auth-required** (`requireAuth` in `beforeLoad`); no session → `/login` carrying this URL (`?token=` included) as `redirect`. On accept: switch to the org, refresh the session, land on its Dashboard | `POST /api/v1/tenancy/invitations/{invitation_id}/accept`, `POST /auth/switch-to-organization`, `POST /auth/refresh`, `GET /auth/me/context` |
| `/organization`                                | Organization picker (select or create)                                                                                                                                                                                                                              | `GET /api/v1/organizations`                                                                                                                  |
| `/organization/$organizationSlug`              | Org-scoped shell — guard chain (auth → team-deployment → provisioned workspace → context sync from the URL; status enforced on leaf routes); renders AppLayout                                                                                                      | memberships + permissions                                                                                                                    |
| `/organization/$organizationSlug/suspended`    | Blocked state for suspended / lapsed organizations                                                                                                                                                                                                                  | —                                                                                                                                            |
| `/organization/$organizationSlug/ (index)`     | Redirects to `/dashboard` (a suspended organization goes to its blocked state instead)                                                                                                                                                                              | —                                                                                                                                            |
| `/organization/$organizationSlug/dashboard`    | Dashboard — the organization's home; an empty state today (`dashboard.manifest.ts`)                                                                                                                                                                                 | —                                                                                                                                            |
| `/organization/$organizationSlug/* (no match)` | Redirect — the Dashboard + toast "Page not found"                                                                                                                                                                                                                   | —                                                                                                                                            |
| **Settings (hash modal — not routes)**         |                                                                                                                                                                                                                                                                     |                                                                                                                                              |
| `#settings/account/…`                          | `profile` · `account` · `security` · `notifications` · `sessions` · `billing` · `integrations` — global `SettingsModal` over any page; `integrations` needs `api-key:read`                                                                                          | profile, MFA, passkey, session, api-key endpoints                                                                                            |
| `#settings/organization/…`                     | `general` · `members` · `roles` — TEAM workspaces only; needs organization context + section permission                                                                                                                                                             | org endpoints per section                                                                                                                    |
| **System**                                     |                                                                                                                                                                                                                                                                     |                                                                                                                                              |
| `/*` (no match)                                | 404                                                                                                                                                                                                                                                                 | —                                                                                                                                            |

> **API:** The FE always calls meepzo-be over HTTP. In development, Vite proxies `/api` to `DEV_API_URL` (default `http://localhost:3000`).

**Auth and tenancy (used by multiple routes):**

- Token refresh: `POST /auth/refresh` (cookie), `GET /users/me`.
- Logout: `POST /auth/logout`.
- Tenancy: the **active org comes from `GET /auth/me/context`** (the JWT `org` claim). It drives the `/` resolver (TEAM → `/organization/$organizationSlug`, the Dashboard; PERSONAL or none → the `/organization` picker) and the organization switcher. In the **team space** the `$organizationSlug` in the URL still drives the membership/status guard + switch-on-navigation; there is no personal space any more . See `docs/reference/routing-and-tenancy.md`.

To ensure **all backend routes exposed via MCP are live** in the frontend: use the backend MCP (meepzo-be-api) to list routes, then add a frontend route and page for any backend resource that doesn’t have a path above.

---

## Frontend design: component library

The app uses **shadcn/ui** as the selected component library. Allowed sources are listed in `agent-os/rules/fe-ui-sources.mdc` (e.g. ui.shadcn.com, shadcn.io, and other shadcn-style sources).

- **Primitives:** Implemented in `src/shared/components/ui/` and built on **Radix UI** (radix-ui monorepo). No other UI library is used for core components.
- **Styling:** Tailwind CSS v4, `cn()` from `@/lib/utils.ts`, and design tokens in `src/index.css` (`@theme`). Dark mode via `.dark` class.
- **Patterns:** `cva` for variant-based APIs; `data-slot` on components; ARIA and accessibility per shadcn/Radix.

### UI primitives in use

| Component    | Path                                     | Used for                                       |
| ------------ | ---------------------------------------- | ---------------------------------------------- |
| Button       | `shared/components/ui/button.tsx`        | Actions, submit, Google sign-in, nav           |
| Input        | `shared/components/ui/input.tsx`         | Text fields, search                            |
| Label        | `shared/components/ui/label.tsx`         | Form labels                                    |
| Card         | `shared/components/ui/card.tsx`          | Content blocks, settings panels                |
| AlertDialog  | `shared/components/ui/alert-dialog.tsx`  | The confirm frame's end panel (`ConfirmPanel`) |
| Sheet        | `shared/components/ui/sheet.tsx`         | Side drawers (`RecordDrawer`)                  |
| Drawer       | `shared/components/ui/drawer.tsx`        | Phone bottom sheets (pickers, confirms)        |
| DropdownMenu | `shared/components/ui/dropdown-menu.tsx` | User menu, actions                             |
| Tooltip      | `shared/components/ui/tooltip.tsx`       | Hints                                          |
| Checkbox     | `shared/components/ui/checkbox.tsx`      | Settings, tables                               |
| Separator    | `shared/components/ui/separator.tsx`     | Visual separation                              |
| Avatar       | `shared/components/ui/avatar.tsx`        | User avatar                                    |
| Switch       | `shared/components/ui/switch.tsx`        | MFA / preference toggles                       |
| Skeleton     | `shared/components/ui/skeleton.tsx`      | Loading placeholders (QueryBoundary)           |
| Popover      | `shared/components/ui/popover.tsx`       | Org switcher, light menus                      |
| Progress     | `shared/components/ui/progress.tsx`      | Profile completeness meter                     |
| Textarea     | `shared/components/ui/textarea.tsx`      | Bio / multi-line inputs (forwards ref for RHF) |

Other shared pieces: **FormError** (forms), **FullPageSpinner**, **RetryError**, **QueryBoundary** (query loading/error wrapper), **DataTable** (rows on one CSS grid with the fold engine, phone rows, selection + bulk bar, virtualised infinite lists, rows grouped under sticky headers; plus its column header, toolbar, column chooser, saved views and row actions), **InviteMemberDialog**, **CreateOrganizationDialog**, **OrganizationSwitcher**, **SettingsModal** (global, hash-driven), **CommandPalette** (cmdk), **PermissionGuard**. Layouts: **AuthLayout** (mounted by the pathless `auth-shell` route), **PublicLayout** (the pathless `public-shell` route), **AppLayout** (mounted by the `$organizationSlug` island); the root shell lives in `app/routes/routeTree.tsx`. **PublicFrame** is the signed-out canvas both default auth and public variants draw — the logo where the organization header puts it, the controls, a centred main — with **PublicCard** (the 360 / 480px card) and **PublicCardHeader**; the organization picker and the 404 draw it too.

All of the above follow the selected component library (shadcn) and design system; no custom or third-party UI libraries are used for core UI.
