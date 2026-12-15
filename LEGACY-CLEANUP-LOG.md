# Legacy / previous-setup cleanup log — LOCAL, DO NOT COMMIT

Running record of legacy / transitional / previous-setup artifacts removed for the
fresh setup + deployment. Excluded from git via `.git/info/exclude` (local-only).

Grouped by the 7 categories from the pre-launch legacy inventory. Each entry notes
**what was removed, why, and the blast radius / any follow-up**.

Branch: `chore/legacy-cleanup`

---

## Category 1 — TEMP design-preview scaffolding

_status: REMOVED (2026-10, L-62 – L-65) — one design per surface_

The TEMP preview system (3 auth layouts: split/spotlight/minimal · 3 public layouts:
centered/card/brand · 4 app shells: Rail/Sidebar/TopNav/Focus · 6 toast styles · the Shuffle
item · AppearancePanel pickers · `authVariant`/`appVariant`/`publicVariant`/`toastVariant`
store fields · `*_VARIANT_COUNT` + `next*Variant` in presets.ts · `SHUFFLE_TEMP`) is gone: the
launch's section bar, sign-in canvas, signed-out canvas and toast bar are the only designs.

## Category 2 — Backend-blocked feature stubs

_status: DONE — commit `ae376ac`_

**Removed the "Branches" settings section** (a placeholder panel deferred to the FE↔BE
integration epic; already hidden from the nav via `sectionsForOrgType`, reachable only
via a direct `#settings/organization/branches` hash):

- Deleted `organization/OrganizationBranchesPanel.tsx` + `.test.tsx`.
- `settings-sections.ts` — removed `'branches'` from `OrganizationSettingsSection` type,
  `SECTIONS_BY_SCOPE.organization`, the `SETTINGS_REGISTRY` entry, and the now-unused
  `GitBranch` icon import; tidied the "omitted until backend" comment.
- `settings-permissions.ts` — removed `branches: 'organization:read'`.
- `settings-modules.ts` — removed the `branches` case.
- `settings.constants.ts` — removed `nav.branches` + its section-label key.
- `SettingsModal.tsx` — removed the panel import + render case.
- Locales `en/es/zh/settings.json` — removed the `nav.branches` string.

Verify: type-check, validate:i18n, validate:testids, SettingsModal suite (144).

**Deferred (NOT removed):** server-side member/role/api-key pagination is _current
client-side working code_, held until magnozy-be's memberships DTO accepts `sort`/`order`.
Not legacy to delete — left as-is.

## Category 3 — Legacy backward-compat shims (runtime)

_status: DONE (partial by design) — commit `13d0f2f`_

**Removed (previous-setup / old-persisted-state shims — dead in a fresh deploy):**

- `settings-hash.ts` `parseSettingsHash` — dropped the legacy `organization/billing` →
  `account/billing` deep-link remap (old bookmarks) + its test. An `organization/billing`
  hash is now just an invalid section → account/profile fallback.
- `theme/presets.ts` `normalizeDensityId` — dropped the legacy `spacious → relaxed` remap.
- `theme/presets.ts` `normalizeLook` — dropped the legacy single-`fontId` look fallback
  (older persisted looks) + its `& { fontId?: string }` type.

Verify: type-check, 80 tests across settings-hash/theme/appearance/theme-store.

**KEPT ON PURPOSE (current API resilience, NOT previous-setup legacy):**

- `tenancy/deployment-mode.ts` + `me-context.ts` — defaults when the **live** backend omits
  flags. Forward-defensive against the current contract.
- `core/http/fetch-client.ts` — non-enveloped response passthrough. Guards the current
  response contract, not old data.

## Category 4 — Legacy / reserved env flags

_status: DONE — commit `9dddde1` (branch chore/remove-dead-email-password-flag)_

Removed the dead `VITE_AUTH_EMAIL_PASSWORD` flag entirely. **`.env.example` turned out to be
editable** (the guardrail exempts the committed, secret-free reference file), so no manual step
was needed. Touched: env-schema.ts (client + build), vite-env.d.ts, platform-config.ts
(AuthMethods field + resolver), auth-methods.ts, the two tests, `.env.example`, and 3 docs
(credentials-and-env, environment-variables runbook, unified-auth-flows).
Verify: type-check, validate:env-example, 86 config/auth tests.

_(original blocker note — superseded:)_

`VITE_AUTH_EMAIL_PASSWORD` is a **dead reserved flag** — defined but never read to render
anything ("no separate password login UI; reserved for future MFA/password flows"). It is
removable, but `.env.example` is agent-blocked and the env-parity validator
(`validate:env-example`) requires schema ↔ `.env.example` to stay in sync, so it must be
removed **atomically** across code + `.env.example`. I did NOT do a partial removal (would
red the env-example CI lane).

If you want it gone, delete in ONE change:

- `.env.example:94` — `VITE_AUTH_EMAIL_PASSWORD=true` (YOU — agent-blocked)
- `src/vite-env.d.ts` — `readonly VITE_AUTH_EMAIL_PASSWORD: string;`
- `src/core/config/env-schema.ts` — the two `VITE_AUTH_EMAIL_PASSWORD` entries (client + build)
- `src/core/config/platform-config.ts` — `emailPassword` field (l.18) + resolver (l.115)
- `src/core/config/auth-methods.ts` — `emailPassword` from the interface
- `src/core/config/auth-methods.test.ts` + `src/shared/forms/AuthForm/AuthForm.test.tsx` —
  the `emailPassword` expectations
- run `pnpm tool:sync-env-example` + `pnpm validate:client-env`

(Or keep it — it's cheap and genuinely "reserved for future".)

## Category 5 — Single-trunk migration guards (ci-policy)

_status: DONE (surgical) — your decision (2026-07-13): "strip old-model bits only"_

- `release-please-manifests.policy.test.ts` — removed the vestigial
  `it('the dev prerelease channel files no longer exist')` test (asserted
  config.dev.json / manifest.dev.json / CHANGELOG-dev.md absent) + its old-model comment +
  the now-unused `existsSync` import. **Kept** the current-config guards (prerelease off,
  publish immediately, plain MAJOR.MINOR.PATCH manifest).
- `post-merge-ci.policy.test.ts` — dropped the "(delivery-model migration §12.2)" citation
  from the comment; the current-wiring assertions stay.
- `rulesets.policy.test.ts` — dropped the "resurrected `dev.json`" old-model example from the
  comment; the "exactly ONE ruleset targeting main" assertion stays.

Kept all current-wiring guards (single-trunk rulesets, post-merge wiring, dependabot flows).
Verify: type-check, ci-policy project (17 files / 77 tests).

_(prior note: originally flagged to keep; you chose the surgical strip.)_

The ci-policy tests (`release-please-manifests.policy.test.ts`, `rulesets.policy.test.ts`,
`post-merge-ci.policy.test.ts`, `dependabot-flows.policy.test.ts`) assert the old
dev-branch / dual-channel model **stays gone** (`config.dev.json` / `manifest.dev.json` /
`CHANGELOG-dev.md` absent) and lock the current single-trunk wiring. **Not deleted** —
they're cheap, protective regression rails; removing them would let the old model creep back
with no safety net. Recommend keeping; delete only if you're certain the old model can never
be reintroduced.

## Category 6 — Removed-auth legacy references

_status: DONE (doc-only) — commit `13d0f2f`_

- `docs/reference/e2e-testids-inventory.md` — removed the stale `mobile-nav-*` "(legacy)"
  testid row (those testids no longer exist anywhere in `src/` or `tests/`).
- **KEPT:** the unified-auth requirement docs that narrate the removal of `/register`
  `/forgot-password` `/reset-password` `/verify-email` — archival requirement history, not
  live wiring. The routes are already gone from code.

## Category 7 — Scratch / working docs at root

_status: DONE — commit `ae376ac`_

- `git rm SESSION.md` — dev-heavy working scratchpad (parked feature-flag-kit notes,
  session logs); committed but not product documentation. No references elsewhere.
- Kept `AGENTS.md`, `SETUP.md`, `CONTRIBUTING.md` etc. — legitimate project docs.

---

## Still on your plate

- **Category 4 (`VITE_AUTH_EMAIL_PASSWORD`)**: to remove, apply the exact edit list under
  Category 4 above — including the agent-blocked `.env.example:94` line — as one atomic change.
- **Category 5 (migration guards)**: kept; delete only if you want to drop the old-model
  safety rails.
- **Category 1 (TEMP design variants)**: kept per your call; collapse to one design per
  surface when you've picked them.

## Summary

Done + merged path: Cat 2, 3, 6, 7 → PR #141.
Kept by decision/design: Cat 1 (all variants), Cat 5 (guards).
Blocked on you: Cat 4 (.env.example).
