# Connect Instagram (`/organization/$organizationSlug/connect`)

Iteration `launch-2026-12-12-ntwn`, ledger row L30. A URL-driven bottom sheet (D7): 560px wide,
full screen up to 640px. Owners and Admins only (`channel-account:manage`).

## Stages (`?stage=`)

`intro` → (Meta's login, a full-page redirect) → `grant` → `choose` → `connecting` → `done`,
and `error` from any of them. One free account skips `choose`; a reconnect of a known business
goes straight to `done`. The sheet closes only in intro, choose, done and error.

## Meta's return

Meta returns to meepzo-be's `META_REDIRECT_URI`, which must be `https://<app>/callback/meta`.
Before leaving, the sheet stashes `{ organizationSlug, returnTo, kind }` in sessionStorage under
`CONNECT_RETURN_KEY` (`connect-return.ts`); the callback page (lead patch) reads it and moves to
`returnTo` with Meta's `code` + `state` (or `error`) appended. The grant stage then posts
`POST /app/social/channel-connections/meta/callback` once per login state (idempotency key
`channel-connect:<state>`), and `connecting` posts `…/{id}/accounts` (≤ 10 at a time).

## Files

The flow itself was promoted to `src/shared/channel-connect/` in L18, because onboarding runs
the same stages inline in its card (a different page family). This island keeps the sheet.

- `connect.route.tsx`, `connect.manifest.ts`, `ConnectPage.tsx` (the sheet).
- `connect.search.ts` — `validateSearch`: the shared flow search (`connect-stage.ts`) plus `from`
  (an in-app path to close to).
- `connect.constants.ts` — the sheet root's test id (the manifest `testId`).
- Shared, in `@/shared/channel-connect/`: `connect-api.ts` (start, callback, pick),
  `connect-model.ts` (error variants, next stage, pick split), `connect-stage.ts` (stages, search
  validation, Meta's return), `connect-return.ts` (the return stash and `connectHref`),
  `channel-connect.constants.ts` (copy keys, flow test ids, pacing), `ConnectStages.tsx` (stage
  switch, with an `inline` variant for onboarding), `useConnectFlow/` (the flow; `prepare`,
  `ready` and `organizationId` options for onboarding), `components/` (one folder per stage plus
  `StageHeader`).
