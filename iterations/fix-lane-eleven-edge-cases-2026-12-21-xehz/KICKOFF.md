# KICKOFF — fix-lane-eleven-edge-cases-2026-12-21-xehz

## 1. Header

- **Iteration:** fix-lane-eleven-edge-cases-2026-12-21-xehz · **Mode:** initial · **Baseline:** none · **Intake mode:** brief (hash `e1789a17f1df`)
- **Sources:** `intake-files/BRIEF.md`; the Round 2 page (https://claude.ai/artifact/BjpmwxrdZz5uVqGpwaqVir), cards #23, #39, #80, #81; magnozy-be's sibling iteration of the same name (the server side, no contract change for this lane) — see [`plans/backend-requests.md`](plans/backend-requests.md).
- **Date:** 2026-12-21 · **Branch:** `fix/lane-eleven-edge-cases` (from `main` `a7666db`)
- **Evidence notation:** as in [`plans/steps-1-3-review.md`](plans/steps-1-3-review.md).
- **Skills:** planned by fe-iteration-planning; built by fe-kickoff-iteration — fe-locale-formatting (row 1), fe-http-forms-errors and fe-i18n-constants (row 2), fe-i18n-constants and fe-e2e-testids (row 3), fe-test-generation and fe-lint-guard everywhere.

## 2. Locked decisions

1. Push policy: local commits, the lead pushes after the freeze and merges after the server PR — [D1](plans/decisions.md).
2. fix · full · website only · branch `fix/lane-eleven-edge-cases` · Baseline none · brief · `xehz` — [D2](plans/decisions.md).
3. One row at a time, no stops; the lead reviews as rows land — [D3](plans/decisions.md), [D4](plans/decisions.md).
4. #23, #81, #39 present on `a7666db`; #80 no website change; #33, #83 server only — [D5](plans/decisions.md).
5. magnozy-be owns the contract; none needed here — [D6](plans/decisions.md).
6. Only the tests the changes reach — [D7](plans/decisions.md).
7. #23 a calendar day: `addCivilMonths` → `localDateOf` → `civilDay` — [D8](plans/decisions.md).
8. #81 one pattern = magnozy-be's `SLUG_REGEX`, pinned; message through `errors` in 11 locales — [D9](plans/decisions.md).
9. #81 the field lower-cases what is typed — [D10](plans/decisions.md).
10. #81 a 400 field / 409 taken URL under its field; else the toast — [D11](plans/decisions.md).
11. #39 the existing entitlements read; locked only on a known plan — [D12](plans/decisions.md).
12. #39 pill + note; a part already on can be turned off, never back on — [D13](plans/decisions.md).
13. One row per bug, then the close — [D14](plans/decisions.md).

## 3. Foundation

- **Theme preset:** n/a — no token changes.
- **Shell:** n/a — unchanged.
- **Stores:** none.
- **Icons:** none new.
- **Shared pieces changed:** `useSettingsEntitlements.ts` (a `lacksPlanSwitch` beside `hasPlanSwitch`, row 3); `my-organizations.ts` (`ORGANIZATION_SLUG_PATTERN`, row 2); `CreateOrganizationDialog` (row 2); `BillingBits.tsx` (row 1); the builder's `SectionShell` (a `badge` after the title, as `SwitchRow` has) and `SwitchRow` (its help line describes the switch) (row 3).

## 4. Route / island map

n/a — no new route, page or dialog. Touched: Settings → Billing (`#settings/account/billing`, the shared `SettingsModal`), the shared `CreateOrganizationDialog` (opened from `/workspaces` and the organization switcher), the automation builder island `…/automations/$automationId/edit` (Collect, Reply under their comment).

## 5. State management map

| Area              | Server state                                             | Client state | URL state | Form state                                                         |
| ----------------- | -------------------------------------------------------- | ------------ | --------- | ------------------------------------------------------------------ |
| Billing DMs box   | `useSettingsEntitlements` (unchanged)                    | —            | —         | —                                                                  |
| Create workspace  | `createOrganization` (unchanged call)                    | —            | —         | RHF + Zod `createOrganizationSchema`; server errors via `setError` |
| Builder plan lock | `useSettingsEntitlements` (the same query, shared cache) | —            | —         | the builder form's `emailOn` / `phoneOn` / `humanOn`               |

## 6. Per-screen build notes

- **Billing DMs box (row 1, #23):** `formatDate(localDateOf(addCivilMonths(resets_on, -1)), { day: 'numeric', month: 'short' }, { civilDay: true })`; `periodStart` removed. Tests: five display zones and a western device zone (`process.env.TZ`), `2027-01-01` → "1 Dec"; `2027-03-31` → "28 Feb". Skill: fe-locale-formatting.
- **Create workspace (row 2, #81):** `ORGANIZATION_SLUG_PATTERN` (= BE `SLUG_REGEX`); the slug lower-cased and trimmed, empty allowed, ≤ 50, then the pattern with `frontend.organization.slugFormat`; the field's error through `translateFormMessage`; the create's 400 field errors / 409 `organization_slug_exists` set under their field with focus, other failures toast. Tests: the four refused shapes and the two allowed ones, the pin, the 400 and 409 mapping, a 500 still toasting. Skills: fe-http-forms-errors, fe-i18n-constants.
- **Builder plan lock (row 3, #39):** `lacksPlanSwitch(entitlements, key)` (known plan and switch not on); Ask for their email / phone: `SectionShell` `badge` = the Creator pill (`data-testid="builder-email-creator"` / `builder-phone-creator`), `help` = the note (`…-creator-note`), the switch `disabled` while locked and off and described by the note; Reply like a person: `SwitchRow` `badge` + `help` + `disabled`, test ids `builder-human-creator` / `builder-human-creator-note`. The pill: `bg-tone-butter text-tone-butter-foreground`, mono, `data-slot="pill"`, `rounded-full` — the prototype's `index.html:4009`. Tests: Free plan (locked, cannot turn on), a draft already on (can turn off, then not on), a plan with the switches (unchanged), unknown plan (unchanged). Skills: fe-i18n-constants, fe-e2e-testids.

Every new string is an i18n key in all 11 locales; #39 adds none (its keys exist), #81 adds one (`frontend.organization.slugFormat`, translated).

## 7. Deviations

- **From the brief, planned:** #39 — a person who may not read billing (an Editor) sees no lock: the plan is unknown to the website for them ([D12](plans/decisions.md); Standing deviation; follow-up F1).
- **From the design, planned:** the locked switch uses the shared switch's disabled look (`disabled:opacity-50`), not a separate 45 % track (`automation-builder.md:76`) — one disabled look for every switch.
- **Project rules over the source:** none beyond the usual (i18n keys, semantic tokens, logical classes).
- **Baseline Standing deviations:** n/a — Baseline none.

## 8. Verification

- The BRIEF acceptance criteria one by one (`plans/acceptance.md` at Close), each with its test or gate.
- Colocated Vitest per changed unit, then `vitest related --run` on the row's changed sources ([D7](plans/decisions.md)); the server's slug rule pinned by a test.
- Static gates per row as the change reaches them: `pnpm type-check`, `pnpm lint` (ESLint), `pnpm biome:check`, Prettier on the changed files, `pnpm validate:tokens`, `validate:testids`, `validate:theme-axis`, `validate:logical`, `validate:i18n`, `validate:i18n-parity`, `validate:structure`.
- Close: `AS-BUILT.md` with the Standing deviations, `plans/test-report.md` (written by hand — magnozy-fe has no `iteration:test-report`), `pnpm iteration:status <iteration> done`; the lead freezes after the review fixes; `pnpm iteration:freeze-check` passes once frozen.

## 9. The route — ordered ledger

| #   | Work item                                                                              | Kind      | Depends on | Skill/driver                             | Acceptance                                                | Assignee | Status                       |
| --- | -------------------------------------------------------------------------------------- | --------- | ---------- | ---------------------------------------- | --------------------------------------------------------- | -------- | ---------------------------- |
| 1   | #23 — the DMs box's start day is a calendar day in every time zone                     | behaviour | —          | fe-locale-formatting                     | BRIEF AC 1; `BillingBits.test.tsx` zones                  | Claude   | done                         |
| 2   | #81 — the workspace URL follows the server's rule; its refusals show under the field   | behaviour | —          | fe-http-forms-errors + fe-i18n-constants | BRIEF AC 2; schema pin + dialog tests                     | Claude   | done                         |
| 3   | #39 — plan-locked builder parts show the Creator pill and note and cannot be turned on | behaviour | —          | fe-i18n-constants + fe-e2e-testids       | BRIEF AC 3; `CollectSection` / `PublicReplySection` tests | Claude   | done — revised → AS-BUILT R1 |
| 4   | Acceptance: `plans/acceptance.md`, the test report, the close                          | verify    | 1–3        | fe-kickoff-iteration › Close             | BRIEF AC 1–3                                              | Claude   | open                         |
