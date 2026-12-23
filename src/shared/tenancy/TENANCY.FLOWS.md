# `src/shared/tenancy/` — Flows

The runtime sequences that span several tenancy modules. Companion tiers:
[OVERVIEW](./TENANCY.OVERVIEW.md) · [PATTERNS](./TENANCY.PATTERNS.md) ·
[POLICIES](./TENANCY.POLICIES.md).

## `/` root resolution

Where a bare `/` lands, decided from the JWT-backed session context.

1. `resolveRootRedirect()` → `ensureSessionContext()` (cache-first read of
   `me/context`: onboarding flag + deployment flags + active org; refetches only
   on a cold boot).
2. `resolveRootTarget(ctx, { pendingInvitations })` (`resolveRootTargetWithInvitations` reads the
   invitations in every organization deployment — never in `personal-only` — and a failed read counts as
   none):
   - **Invited with no organization:** pending invitations, a team deployment and no active team
     org → `/organization`, the picker, which lists them with Accept / Decline. Checked _before_
     onboarding: team-only onboarding creates an organization, and an invitee must not get a second,
     empty one. After an accept the organization is active, so the next decision is onboarding (its
     profile steps only — the workspace step is skipped for someone who belongs to an organization) or
     the organization's home.
   - **Onboarding first, every mode:** `needsOnboarding(ctx)` (i.e.
     `!user.onboarding_completed`) → `/onboarding`. This is checked _before_ any
     active-org routing, so a personal deployment's auto-provisioned org does not
     short-circuit a fresh user past the wizard.
   - **Invited member of an organization:** an active TEAM and pending
     invitations → `/organization`, where they accept or decline them and star the organization that
     opens at sign-in. Only `/` decides this; `workspaceRedirectForTeamEntry` never holds an
     organization's URL up for an invitation. One organization and nothing pending → straight in.
   - Then the active org: a TEAM with a slug (outside a `personal-only`
     deployment) → its home, `/organization/$slug` (`organizationHome(slug)`),
     which sends the member on to the Dashboard —
     or to the picker when they cannot read that org. Everything else — no active
     org, a PERSONAL active org, a `personal-only` deployment — → `/organization`
     (the picker): personal workspaces have no organization, and the picker's list
     and "Create organization" lead into one.
   - **Which org is active after a sign-in** is decided by magnozy-be, not here: the login
     token names the organization the person pinned (Settings › Account › "Workspace at sign-in", or the
     account menu's "Opens at sign-in" — `useSignInWorkspace`, `PATCH /users/me/settings`), else
     the organization they last switched to (each `/auth/switch-to-organization` remembers it), else
     their newest organization, and the personal workspace only when they have no organization. So a returning member's `/` goes straight to their organization's home; nothing is
     stored in the browser.
3. Resolver returns the redirect. The retired `/dashboard` URL redirects to `/`, so
   it resolves the same way.

Entry point: `organization-resolver.ts` · Ends at: a redirect target, never an island.

## Organization switch

Re-mints the global access token and re-points every derived surface at the new org.

1. `switchToOrganization(orgId)` → `liveSwitch('/auth/switch-to-organization', …)`. A call for
   the organization the latest open switch is already moving to joins it and gets its answer:
   one POST, so neither caller goes on before the token has moved.
2. `liveSwitch` bumps `switchGeneration`, POSTs, and **discards** the response if a
   newer switch superseded it in flight (stale generation → return `undefined`).
3. On the winning switch: `setAccessToken` + `scheduleTokenRefresh` +
   `applyActiveOrg` (updates `me/context` cache: active org, permissions, role).
4. `deriveOrgContext(result)` syncs the store, which also moves the organization
   list's `isActive` (derived from the store on read, never cached); an analytics
   `organizationSwitched` event fires.

Entry points: `switch.ts` (`switchToOrganization` / `switchToPersonal`) ·
Guard: monotonic `switchGeneration` · Ends at: new token + derived context.

## Switch to personal (404-safe)

1. `switchToPersonal()` reads cached `me/context`; if `personalOrganizationId` is
   falsy → return `undefined` (no request — the switch would 404).
2. Otherwise `liveSwitch('/auth/switch-to-personal', {})` → same token + context
   application as an org switch.

Entry point: `switch.ts` · Guard: `personalOrganizationId` present.

## Leave or delete the active workspace (#76)

1. The leave (`POST /organization/leave`) or the delete (`DELETE /tenancy/organization`) lands;
   the token still carries that workspace's `org` claim, and me/context would 404 on it.
2. `renewSessionAfterLeaving()` cancels the workspace's reads still out
   (`cancelOrganizationQueries`), drops the session context (the refresh switches back to the
   organization the cached context names), lets a refresh in flight settle, then
   `refreshAccessToken()` — magnozy-be re-checks the session's workspace and falls back to the
   pinned, last switched or newest team, or none — and cancels again once the token has moved.
3. `hydrateSessionContext()` reads me/context with the new token, which moves the store onto the
   next workspace as a switch's answer does, so a later read (a live poll, a refetch on focus) is
   keyed to the workspace its token carries; then `removeOrganizationQueries` drops everything
   cached under the workspace left.
4. The caller closes its confirm, navigates to `/` (the resolver reads the context from the cache)
   and toasts. A renewal that fails — the refresh or the context read — runs
   `window.location.assign('/')` and never settles: the boot refresh does the same move.

Entry points: `useLeaveOrganization` (`shared/hooks/useMembers`) · Settings › General › Delete
workspace · Ends at: the next workspace's token and context, or none.
