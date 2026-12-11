# `src/shared/api/`

Cross-page API helpers and domain schemas. Files here are imported by both `src/pages/*` and `src/shared/components/*`, so they must live outside both layers.

All fetchers call **meepzo-be over HTTP** via `apiClient` (or raw `authFetch` for auth). Local dev proxies `/api` to `DEV_API_URL` (default `http://localhost:3000`). Test fixtures live under `tests/fixtures/`. `app/` holds the organization shell's shared value sets and clock helpers; nothing in it is fixture data.

## Files

| File                                           | What it holds                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `auth-contracts.ts`                            | Zod schemas for auth — MFA/reset/verify inputs, shared by `pages/mfa`, `auth-api`, …                                                                                                                                                                                                                                                                                                                             |
| `auth-api.ts` (+ .test)                        | Auth fetchers (login, register, forgot/reset password, verify email, MFA). Raw `fetch`, not `apiClient`, to avoid interceptor recursion                                                                                                                                                                                                                                                                          |
| `organization-contracts.ts`                    | Zod schemas for org-domain entities — `Member`, `MemberInvitation`, `OrgRole`, `RoleSummary`, `ApiKey`, `Plan`, `Subscription`; `isInvitationExpired` (the members panel)                                                                                                                                                                                                                                        |
| `organization-api.ts`                          | Fetcher functions for org-domain resources (members, invitations, roles, api-keys, billing) — will shrink as resource pages adopt `useList<T>()` etc.                                                                                                                                                                                                                                                            |
| `uploads-api.ts` (+ .test)                     | The storage flow meepzo-be requires before a file can be attached: `POST /uploads` (presign) → raw XHR of the bytes to storage (only XHR reports upload progress) → `POST /uploads/:id/confirm`. Returns the FINAL key the attach routes want; `organization-file` is the organization purpose (10 MB). The storage write deliberately bypasses `apiClient`: `isApiOriginUrl` keeps the token off other origins  |
| `organization-logo-api.ts` (+ .test)           | `uploadOrganizationLogo` / `removeOrganizationLogo` — the uploads flow, then `PUT` / `DELETE` on `/tenancy/organization/logo`. Deliberately NOT in `organization-api.ts`: that module is reachable from the entry chunk (`shared/tenancy/organization-membership.ts` resolves the active organization on boot), so importing the uploads client there put it on the first-paint graph and tipped the size budget |
| `notifications-api.ts`                         | Notification inbox + preference fetchers                                                                                                                                                                                                                                                                                                                                                                         |
| `notification-contracts.ts`                    | Zod schemas for notifications                                                                                                                                                                                                                                                                                                                                                                                    |
| `bug-report-contracts.ts`                      | Zod schemas for `POST /users/me/bug-reports` — the body (description, input method, page, version; no name, email or user id: meepzo-be stamps the reporter from the session) and the stored report                                                                                                                                                                                                              |
| `bug-report-api.ts` (+ .test)                  | `createBugReport` (the send's idempotency key from `useAppMutation`) and `currentPagePath` (pathname only — no query or fragment). Used by `shared/components/BugReport`                                                                                                                                                                                                                                         |
| `user-settings-api.ts` (+ .test)               | `fetchSignInWorkspace` / `saveSignInWorkspace` — `default_organization_id` on `GET` / `PATCH /users/me/settings`: the workspace pinned to open at sign-in, or `null` for the workspace used last; `userSettingsQueryKeys.signInWorkspace`. Used through `shared/hooks/useSignInWorkspace` by Settings › Account and the account menu                                                                             |
| `app/app-schema.ts`                            | The organization shell's shared value sets — sections, tones, weekdays and delete reasons, as Zod enums with their inferred types                                                                                                                                                                                                                                                                                |
| `app/app-time.ts`, `app/app-week.ts` (+ .test) | The organization clock (calendar dates, clock times and instants in the organization's time zone) and the week, Monday first                                                                                                                                                                                                                                                                                     |

Organization/tenancy infrastructure (`my-organizations.ts`, `tenancy-service.ts`,
organization context/membership/resolver) lives in **`src/shared/tenancy/`** — see
`src/shared/tenancy/TENANCY.OVERVIEW.md`.

## Why this exists

Per the dependency rule:

- `shared/components/SettingsModal/organization/OrganizationMembersPanel.tsx` imports `Member` from `organization-contracts.ts`
- the `pages/organization/$organizationSlug/members/` island also imports `Member`

If the schemas lived in `pages/`, shared components would import from pages (forbidden). If they lived in `shared/components/`, they'd be coupled to a specific component. **`shared/api/` is the cross-layer home for files reached by both `shared/*` and `pages/*`.**

## Boundary with other layers

- **`shared/api/` ≠ `core/`** — core holds framework-agnostic _platform_ services (auth, http, rbac). shared/api holds _domain_ helpers (org members, tenancy bootstrap).
- **`shared/api/` ≠ `shared/hooks/`** — hooks call these api files; they're not the same thing.
- **`shared/api/` ≠ `shared/store/`** — store is Zustand state; api is fetcher functions + schemas.

## What's coming

When resource pages are rewritten to use `useList<Member>('members')`, `useCreate<RoleSummary>('roles')`, etc. (the shared CRUD hooks), `organization-api.ts` shrinks dramatically — most of its functions disappear, leaving only special-case operations (`getMyPermissions`, `acceptInvitation`).
